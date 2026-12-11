#!/usr/bin/env python3
"""Cenas da Kombú pelo Codex (cota do ChatGPT do dono), sem pilotar o ChatGPT no Chrome.

Dono, 10/12/2026: delegar ao Codex a criação de imagens para não gastar token do Claude com navegador.
Cada cena é um "job": uma pasta com a garrafa de estúdio de referência e uma conversa própria do Codex.
As edições (cor, câmera, tamanho da garrafa) continuam na MESMA conversa, como era no ChatGPT.

  cena_codex.py nova <job> <ref.png> "<pedido>"      cria a pasta do job e gera a versão 1
  cena_codex.py editar <job> "<instrução de edição>"  gera a próxima versão na mesma conversa

Saída: JSON curto com o caminho da versão nova (jobs em claude-propostas/2026-12-02-gpt/codex/<job>/).
A conferência (rótulo palavra por palavra, rotcor.py, tamanho da garrafa) continua com o Claude.
"""
import glob
import json
import os
import re
import shutil
import subprocess
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
JOBS = os.path.normpath(os.path.join(AQUI, "..", "..", "2026-12-02-gpt", "codex"))
CODEX = "/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex"
TEMPO_MAX = 900  # gera, confere e refaz até 2 vezes
SINAIS_LIMITE = re.compile(r"usage limit|rate limit|too many|limit reached|quota|try again later", re.I)
FIXO = (" Use sua ferramenta de geração de imagem. A garrafa de referência está em ref.png: mantenha o rótulo EXATAMENTE"
        " igual, letra por letra, com as mesmas cores, o mesmo emblema e o mesmo '500 ml'. Formato vertical 9:16."
        " Sem texto na imagem além do rótulo.")

# Dono, 11/12/2026: sem buraco de qualidade; o Codex confere a própria cena e refaz antes de entregar. O script ainda
# compara, palavra por palavra, o texto do rótulo que ele leu na referência e na cena.
def confere(v):
    return (f" Salve como ./v{v}.png nesta pasta. DEPOIS CONFIRA VOCÊ MESMO: abra ref.png e v{v}.png com a ferramenta de"
            " ver imagem, amplie o rótulo e compare letra por letra. Reprova: qualquer palavra, número ou sinal do rótulo"
            " diferente, faltando ou a mais (inclusive o fio sob o '500 ml'); emblema, flor ou fruta do rótulo trocados;"
            " cor do rótulo ou da bebida visivelmente diferente da referência; garrafa cortada, torta ou com outra forma;"
            " tampa fora de cerca de 20% do topo ou garrafa fora de 50 a 60% da altura da imagem; qualquer texto fora do"
            " rótulo. Reprovou: corrija e salve por cima, no máximo 2 novas tentativas. Na resposta final transcreva o"
            " texto do rótulo da referência e da cena (uma entrada por palavra ou número) e dê o veredito da última versão.")


ESQUEMA = {
    "type": "object", "additionalProperties": False,
    "required": ["aprovada", "tentativas", "problemas", "texto_rotulo_ref", "texto_rotulo_cena"],
    "properties": {
        "aprovada": {"type": "boolean"}, "tentativas": {"type": "integer"},
        "problemas": {"type": "array", "items": {"type": "string"}},
        "texto_rotulo_ref": {"type": "array", "items": {"type": "string"}},
        "texto_rotulo_cena": {"type": "array", "items": {"type": "string"}},
    },
}


def palavras(lista):
    import unicodedata
    texto = unicodedata.normalize("NFKD", " ".join(lista)).encode("ascii", "ignore").decode().upper()
    return {p for p in re.findall(r"[A-Z0-9]+", texto) if len(p) >= 2}


def proxima(job):
    feitas = glob.glob(os.path.join(job, "v*.png"))
    return 1 + max([int(re.findall(r"v(\d+)", os.path.basename(f))[0]) for f in feitas] or [0])


def rodar(cmd, job, versao):
    destino = f"v{versao}.png"
    try:
        r = subprocess.run(cmd, cwd=job, capture_output=True, text=True, timeout=TEMPO_MAX)
        log = (r.stdout or "") + (r.stderr or "")
    except subprocess.TimeoutExpired:
        return {"status": "erro", "motivo": f"Codex passou de {TEMPO_MAX}s"}
    sessao = re.search(r"session id:\s*([0-9a-f-]{36})", log)
    if sessao and not os.path.exists(os.path.join(job, "sessao.txt")):
        open(os.path.join(job, "sessao.txt"), "w").write(sessao.group(1))
    caminho = os.path.join(job, destino)
    ok = os.path.exists(caminho) and "pixelWidth" in subprocess.run(
        ["sips", "-g", "pixelWidth", caminho], capture_output=True, text=True).stdout
    if not ok:
        texto = log[-1500:]
        return {"status": "limite" if SINAIS_LIMITE.search(texto) else "erro", "motivo": texto[-300:]}
    try:
        veredito = json.load(open(os.path.join(job, "resposta.txt"), encoding="utf-8"))
    except (OSError, ValueError):
        return {"status": "erro", "motivo": "o Codex não devolveu a conferência em JSON", "imagem": caminho}
    ref, cena = palavras(veredito.get("texto_rotulo_ref", [])), palavras(veredito.get("texto_rotulo_cena", []))
    problemas = list(veredito.get("problemas", []))
    if cena - ref:
        problemas.append("texto a mais no rótulo: " + ", ".join(sorted(cena - ref)))
    if ref - cena:
        problemas.append("texto faltando no rótulo: " + ", ".join(sorted(ref - cena)))
    pequena = os.path.join(job, f"v{versao}-conf-512.jpg")
    subprocess.run(["sips", "-Z", "512", "-s", "format", "jpeg", caminho, "--out", pequena], capture_output=True)
    aprovada = bool(veredito.get("aprovada")) and not (cena - ref) and not (ref - cena)
    return {"status": "ok" if aprovada else "reprovada_codex", "versao": versao, "imagem": caminho, "conferir": pequena,
            "tentativas": veredito.get("tentativas"), "problemas": problemas}


def main():
    if not ((len(sys.argv) == 5 and sys.argv[1] == "nova") or (len(sys.argv) == 4 and sys.argv[1] == "editar")):
        print(__doc__); sys.exit(1)
    acao, nome = sys.argv[1], sys.argv[2]
    job = os.path.join(JOBS, nome)
    if acao == "nova":
        ref, pedido = sys.argv[3], sys.argv[4]
        os.makedirs(job, exist_ok=True)
        shutil.copy(ref, os.path.join(job, "ref.png"))
        v = proxima(job)
        json.dump(ESQUEMA, open(os.path.join(job, "esquema.json"), "w"))
        cmd = [CODEX, "exec", "--skip-git-repo-check", "-s", "workspace-write", "-i", "ref.png",
               "--output-schema", "esquema.json", "-o", "resposta.txt", pedido + FIXO + confere(v)]
    elif acao == "editar":
        sessao_txt = os.path.join(job, "sessao.txt")
        if not os.path.exists(sessao_txt):
            print(json.dumps({"status": "erro", "motivo": "job sem sessao.txt; rode 'nova' primeiro"})); sys.exit(1)
        v = proxima(job)
        json.dump(ESQUEMA, open(os.path.join(job, "esquema.json"), "w"))
        cmd = [CODEX, "exec", "resume", "--skip-git-repo-check", "-c", 'sandbox_mode="workspace-write"',
               "--output-schema", "esquema.json", "-o", "resposta.txt", open(sessao_txt).read().strip(),
               sys.argv[3] + " Edite a última imagem que você gerou, sem mudar o rótulo." + confere(v)]
    else:
        print(__doc__); sys.exit(1)
    print(json.dumps(rodar(cmd, job, v), ensure_ascii=False))


if __name__ == "__main__":
    main()
