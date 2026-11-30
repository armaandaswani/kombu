"""Pré-check da rodada do piloto automático (Claude): roda o estado.mjs e diz o que a rodada precisa fazer,
para o Claude ler só as seções do AUTOPILOTO.md que vai usar. Fila cheia: escreve a linha do diário e sai com 3.
Uso: python3 checar-fila.py"""
import os, re, sys, json, subprocess, datetime
from zoneinfo import ZoneInfo

AQUI = os.path.dirname(os.path.abspath(__file__))
RENDER = os.path.join(AQUI, "2026-11-03-direcao-criativa", "render")
ROTEIRO = os.path.join(AQUI, "AUTOPILOTO.md")
DIARIO = os.path.expanduser("~/Documents/Kombú Vault/07 Instagram e Conteúdo/Diário do piloto automático.md")
CURVA = os.path.expanduser("~/Documents/Kombú Vault/07 Instagram e Conteúdo/Curva de seguidores.md")
COMENTARIOS = os.path.join(AQUI, "comentarios")
MIN_FEED, MIN_STORIES = 16, 5          # regras do AUTOPILOTO.md (passo 2) e do prompt da tarefa


def secoes(*titulos):
    linhas = open(ROTEIRO, encoding="utf-8").read().splitlines()
    ini = [i for i, l in enumerate(linhas) if l.startswith("## ") or l.startswith("### ")]
    out = []
    for t in titulos:
        for k, i in enumerate(ini):
            if linhas[i].lstrip("# ").startswith(t):
                fim = ini[k + 1] if k + 1 < len(ini) else len(linhas)
                out.append(f"{linhas[i].strip()} = linhas {i + 1}-{fim}")
    return out


def seguidores(hoje):
    """Registra a linha do dia em Curva de seguidores.md (dono, 30/11/2026). Devolve os seguidores ou None."""
    try:
        r = subprocess.run(["node", "comentarios.mjs", "conta"], cwd=COMENTARIOS, capture_output=True, text=True, timeout=180)
        d = json.loads(r.stdout[r.stdout.index("{"):])
        n = d["conta"]["followers_count"]
        ultimo = lambda k: (d.get(k) or [[None, "?"]])[-1][1] if isinstance(d.get(k), list) else "?"
        reach = d.get("reach") if isinstance(d.get("reach"), list) else []
        ontem = reach[-2][1] if len(reach) > 1 else "?"
        visitas = d.get("profile_views", "?")
        data = f"{hoje:%d/%m/%Y}"
        texto = open(CURVA, encoding="utf-8").read()
        if f"| {data} |" not in texto:
            linhas = texto.splitlines()
            fim = max(i for i, l in enumerate(linhas) if l.startswith("| "))
            linhas.insert(fim + 1, f"| {data} | {n} | {ultimo('follower_count')} | {ontem} | {visitas} |")
            texto = "\n".join(linhas) + "\n"
            texto = re.sub(r"^atualizado: .*$", f"atualizado: {hoje:%Y-%m-%d}", texto, count=1, flags=re.M)
            open(CURVA, "w", encoding="utf-8").write(texto)
        print(f"Seguidores: {n} (linha de {data} em Curva de seguidores.md)")
        return n
    except Exception as e:
        print("Seguidores: não consegui registrar (" + str(e)[:120] + "). Rode node comentarios.mjs conta no passo 7.")
        return None


def main():
    r = subprocess.run(["node", "estado.mjs"], cwd=RENDER, capture_output=True, text=True, timeout=180)
    try:
        est = json.loads(r.stdout[r.stdout.index("{"):])
    except ValueError:
        print("FALHA estado.mjs:", (r.stderr or r.stdout).strip()[-400:])
        print("Leia AUTOPILOTO.md, passo 1 (Estado), e siga.")
        sys.exit(2)
    hoje = datetime.datetime.now(ZoneInfo("America/Manaus")).date()
    feed, ate = est.get("diasDeFeed", 0), est.get("storiesAte")
    ate_d = datetime.date.fromisoformat(ate) if ate else hoje - datetime.timedelta(days=1)
    alvo = hoje + datetime.timedelta(days=MIN_STORIES - 1)
    faltam = [(ate_d + datetime.timedelta(days=i + 1)).isoformat() for i in range((alvo - ate_d).days)]
    precisa_feed = feed < MIN_FEED
    n = seguidores(hoje)
    print(f"Feed: {feed} dias na fila ({len(est.get('feedPendentes', []))} posts){' -> PRECISA de lote de 6' if precisa_feed else ' (ok)'}")
    print(f"Stories até {ate_d:%d/%m}; faltam: {', '.join(faltam) if faltam else 'nenhum'}")
    if not precisa_feed and not faltam:
        quebra = not open(DIARIO, "rb").read().endswith(b"\n")
        with open(DIARIO, "a", encoding="utf-8") as f:
            f.write("\n" * quebra +f"- {hoje:%d/%m/%Y}, rodada das 20h: {str(n) + ' seguidores, ' if n else ''}fila ok, {feed} dias. Stories até {ate_d:%d/%m}. (pré-check em Python)\n")
        print("TUDO CHEIO: linha escrita no diário. Responda numa linha e termine.")
        sys.exit(3)
    ler = ["Divisão com o Codex", "Nunca"]
    ler += ["2. Precisa", "3. Pauta", "4. Produção", "5. Entrar"] if precisa_feed else []
    ler += ["VOICE PROFILE"] if (precisa_feed or faltam) else []
    ler += ["6. Stories"] if faltam else []
    ler += ["7. Seguidores"]
    print("Leia do AUTOPILOTO.md só estas seções (Read com offset/limit):")
    print("\n".join("  " + s for s in secoes(*ler)))
    if not precisa_feed:
        print("Feed cheio: pule os passos 2 a 5.")


if __name__ == "__main__":
    main()
