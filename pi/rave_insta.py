#!/usr/bin/env python3
"""rave.wien → Instagram: postet die vorbereiteten Tages-Posts von rave.wien/ig/queue.json.

Läuft auf dem Raspberry Pi alle 10 Minuten (cron). Zugangsdaten stehen nur lokal in
~/.rave-insta/config (IG_USER / IG_PASS), nie im Repository.

  python3 rave_insta.py            # normaler Lauf (cron): fällige Posts veröffentlichen
  python3 rave_insta.py login      # einmalig anmelden (fragt ggf. nach Sicherheitscode)
  python3 rave_insta.py status     # zeigt, was ansteht und was schon gepostet ist
  python3 rave_insta.py test       # lädt den nächsten Post herunter, postet aber NICHT
  python3 rave_insta.py jetzt DATUM  # postet den Post für DATUM (JJJJ-MM-TT) sofort
  python3 rave_insta.py pause | weiter   # automatisches Posten an/aus
  python3 rave_insta.py mailtest  # schickt eine Testmail (wenn Infomails eingerichtet sind)
  python3 rave_insta.py passwort  # neues Instagram-Passwort eintragen und neu anmelden
  python3 rave_insta.py update    # sofort nach einer neuen Programmversion suchen
  python3 rave_insta.py abruf     # Event-Quellen jetzt abrufen (läuft sonst täglich ab ca. 05:25 von selbst)
  python3 rave_insta.py auftrag   # offene Abruf-Aufträge aus der Warteschlange jetzt abarbeiten
  python3 rave_insta.py browser   # richtet den Browser für Instagram-Bilder/Nachtseiten ein (Playwright im eigenen Ordner)
  python3 rave_insta.py igtest NAME  # prüft, ob das Instagram-Profilbild von NAME gefunden wird (lädt nichts hoch)
  python3 rave_insta.py schluessel  # zeigt den Schlüssel, den du einmalig bei GitHub hinterlegst

Abruf (Hauptsuche): Täglich ab ca. 05:25 holt der Pi alle Quellseiten (Clubprogramme, Portale, Eventseiten, Veranstalter-Websites)
von deinem Heimanschluss aus – Seiten, die GitHub/Claude oft gesperrt bekommen. Schutzseiten (Captcha, Cloudflare) werden NICHT umgangen,
ra.co wird nicht abgerufen. Dazu lädt er ohne Anmeldung (ohne Cookies, NICHT mit dem rave.wien-Konto) ein paar Instagram-Profilbilder
von Veranstaltern ohne Bild herunter (höchstens 30 am Tag, mit Pausen). Das Ergebnis geht verschlüsselt in den GitHub-Branch „abruf-pi“.
Dafür braucht der Pi einmalig einen Schreib-Schlüssel bei GitHub (Deploy key) – siehe „schluessel“.
Nur Änderungen: Der Pi merkt sich je Seite einen Fingerabdruck des Texts und meldet, welche Seiten sich seit dem letzten Abruf geändert haben.
Warteschlange: Alle 10 Minuten schaut der Pi im GitHub-Branch „abruf-auftrag“ nach Aufträgen (Linklisten der automatischen Läufe) und liefert
sie in „abruf-<id>-pi“ ab. Zwischendateien liegen im Arbeitsspeicher (/dev/shm) und werden nach jedem Lauf gelöscht.

Story: Tagesposts gehen am Vortag um ca. 8 Uhr raus, ihre Story am selben Tag um ca. 16 Uhr (Zeit kommt als "story_ab" aus der
Warteschlange, siehe ig/plan.json; ohne "story_ab": kurz nach Mitternacht am Veranstaltungstag); Zwischenposts 10–45 Minuten nach dem Post. Geteilt wird bei Tagesposts mit allen
Event-Bildern (höchstens 4, im Abstand von einigen Minuten), bei Zwischenposts mit dem ersten Bild; angehängte Extra-Bilder
kommen nicht in die Story. Jede Story hat einen antippbaren Verweis auf den Post. Abschalten: STORY=nein in ~/.rave-insta/config.

Reddit (STANDARDMÄSSIG AUS – Reddit hat die RSS-Feeds am 13.11.2026 abgeschaltet): Zweimal am Tag (ab 9 und ab 19 Uhr) schaute der Pi in die neuesten Posts auf r/wien (öffentlicher RSS-Feed, ohne Anmeldung)
und schickt eine Mail mit den Links, wenn es neue Posts über Raves/Techno/Fortgehen gibt. Abschalten: REDDIT=nein in ~/.rave-insta/config.
Von Hand: ~/rave-insta/rave reddit

Aktualisierung: Der normale Lauf prüft höchstens einmal pro Stunde, ob es auf rave.wien eine neue Version dieses
Programms gibt. Eine neue Version wird erst getestet (Selbsttest in eigenem Prozess) und nur dann übernommen;
die vorige Version bleibt als rave_insta.bak.py daneben liegen.

Infomails (optional, in ~/.rave-insta/config): MAIL_TO, SMTP_USER, SMTP_TOKEN, ggf. SMTP_HOST/SMTP_PORT
(Standard: Proton, smtp.protonmail.ch:587 mit STARTTLS; der Token wird in Proton unter SMTP-Einstellungen erzeugt).
"""
import json, os, sys, time, random, logging, urllib.request, urllib.error, hashlib, subprocess, re
from datetime import datetime, timezone, timedelta
from pathlib import Path

VERSION = "2026-12-28.2"
BASE = os.environ.get("RW_BASE", "https://rave.wien/")
SELF = Path(__file__).resolve()
UPDATE_ALLE = timedelta(hours=1)
HOME = Path.home() / ".rave-insta"
STATE = HOME / "state.json"
SESSION = HOME / "session.json"
CONFIG = HOME / "config"
PAUSE = HOME / "PAUSE"
DL = HOME / "bilder"
MAX_VERSPAETUNG = timedelta(hours=6)   # was länger überfällig ist, wird nicht mehr nachgeholt
MAX_POSTS_24H = 4                      # Sicherheitsnetz: mehr wird an einem Tag nie automatisch gepostet
STORY_NACH_MIN = (10, 45)              # Zwischenposts (und Tagesposts, deren Morgen schon vorbei ist): Story 10–45 Minuten nach dem Post
STORY_MORGEN = (0, 2, 18)              # Tagesposts: Story kurz nach Mitternacht am Veranstaltungstag (00:02–00:20 Wiener Zeit) – 24 h sichtbar = genau der Eventtag
STORY_AUFGEBEN = timedelta(hours=3)    # nach 3 Fehlversuchen oder so langer Überfälligkeit wird die Story aufgegeben
STORY_MAX_BILDER = 4                   # Tagesposts: höchstens so viele Event-Bilder als Story-Serie
STORY_ABSTAND_MIN = (2, 6)             # weitere Story-Bilder frühestens 2–6 Minuten nach dem vorigen (nächster Lauf)
# Fehler, bei denen Instagram bremst oder eine Bestätigung will: Story-Serie für den Tag sofort beenden, nicht weiter probieren
STORY_STOPP = ("ChallengeRequired", "FeedbackRequired", "PleaseWaitFewMinutes", "LoginRequired", "RateLimitError", "ClientThrottledError", "SentryBlock")
STREUUNG_MIN = 30                      # jeder Post erscheint zufällig bis zu 30 Minuten vor oder nach der geplanten Zeit

def wann(p):
    """Tatsächlicher Zeitpunkt: geplante Zeit ± bis zu STREUUNG_MIN Minuten, je Post fest ausgewürfelt (bleibt bei jedem Lauf gleich)."""
    at = datetime.fromisoformat(p["posten_ab"])
    h = int(hashlib.sha256((p["datum"] + p["posten_ab"]).encode()).hexdigest(), 16)
    return at + timedelta(minutes=h % (2 * STREUUNG_MIN + 1) - STREUUNG_MIN)

HOME.mkdir(parents=True, exist_ok=True)
try: HOME.chmod(0o700)
except OSError: pass
logging.basicConfig(filename=HOME / "log.txt", level=logging.INFO,
                    format="%(asctime)s %(levelname)s %(message)s")
log = logging.getLogger("rave")
def say(msg):
    print(msg); log.info(msg)

def load_config():
    cfg = {}
    if CONFIG.exists():
        for line in CONFIG.read_text().splitlines():
            if "=" in line and not line.strip().startswith("#"):
                k, v = line.split("=", 1); cfg[k.strip()] = v.strip().strip('"')
    return cfg

def mail(betreff, text, bilder=()):
    """Schickt eine Infomail, falls eingerichtet. Fehler beim Mailen stoppen nie das Posten."""
    cfg = load_config()
    to = cfg.get("MAIL_TO"); user = cfg.get("SMTP_USER") or to; token = cfg.get("SMTP_TOKEN")
    if not to or not token:
        return False
    import smtplib, ssl
    from email.message import EmailMessage
    from email.utils import formatdate, make_msgid
    m = EmailMessage()
    m["From"] = f"rave.wien Pi <{user}>"; m["To"] = to; m["Subject"] = betreff
    m["Date"] = formatdate(localtime=True); m["Message-ID"] = make_msgid(domain="rave.wien")
    m.set_content(text)
    try:   # Bilder direkt in der Mail anzeigen (und als Anhang dabei)
        vorhanden = [Path(b) for b in bilder if Path(b).exists()][:10]
        if vorhanden:
            import html as _html
            cids = [make_msgid(domain="rave.wien") for _ in vorhanden]
            body = "<div style=\"font-family:sans-serif;font-size:15px;white-space:pre-wrap\">" + _html.escape(text) + "</div>" + "".join(
                f"<p><img src=\"cid:{c[1:-1]}\" style=\"max-width:420px;width:100%;height:auto;border-radius:8px\"></p>" for c in cids)
            m.add_alternative(body, subtype="html")
            for c, b in zip(cids, vorhanden):
                m.get_payload()[1].add_related(b.read_bytes(), "image", "jpeg", cid=c, filename=b.name)
    except Exception as e:
        log.error(f"Bilder konnten nicht an die Mail gehängt werden: {e}")
    try:
        with smtplib.SMTP(cfg.get("SMTP_HOST", "smtp.protonmail.ch"), int(cfg.get("SMTP_PORT", "587")), timeout=60) as sm:
            sm.starttls(context=ssl.create_default_context()); sm.login(user, token); sm.send_message(m)
        log.info(f"Infomail geschickt: {betreff}"); return True
    except Exception as e:
        log.error(f"Infomail fehlgeschlagen ({betreff}): {e}"); return False

TAGE = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"]
TITEL = {}   # Kennung → Titel der Zwischenposts (aus der Warteschlange)
def tag(d):
    if not re.match(r"^\d{4}-\d{2}-\d{2}$", d):
        return TITEL.get(d, d)
    x = datetime.strptime(d, "%Y-%m-%d"); return f"{TAGE[x.weekday()]} {x.day}.{x.month}."

def problem_mail(state, key, betreff, text):
    """Problem-Mails nur einmal pro Post bzw. Problem – nicht bei jedem 10-Minuten-Lauf."""
    sent = state.setdefault("mails", {})
    for k in [k for k, t in sent.items() if datetime.now(timezone.utc) - datetime.fromisoformat(t) > timedelta(days=30)]:
        del sent[k]   # alte Einträge aufräumen
    if key in sent:
        return
    if mail(betreff, text):
        sent[key] = datetime.now(timezone.utc).isoformat()

def self_update(state, force=False):
    """Holt die aktuelle Programmversion von rave.wien. True = neue Version installiert (Prozess danach neu starten)."""
    now = datetime.now(timezone.utc); last = state.get("update_check")
    if not force and last and now - datetime.fromisoformat(last) < UPDATE_ALLE:
        return False
    state["update_check"] = now.isoformat(); save_state(state)
    neu = fetch(BASE + "pi/rave_insta.py", binary=True)
    if neu == SELF.read_bytes():
        return False
    h = hashlib.sha256(neu).hexdigest()[:12]
    def fehler(grund):
        say(f"Update {h} nicht übernommen: {grund}")
        problem_mail(state, f"update {h}", "⚠️ rave.wien Pi: Programm-Update nicht übernommen",
                     f"Auf rave.wien liegt eine neue Version des Pi-Programms, sie hat aber den Selbsttest nicht bestanden und wurde NICHT installiert. "
                     f"Die bisherige Version läuft weiter.\n\nGrund: {grund}")
        save_state(state); return False
    if len(neu) > 300_000 or "rave.wien → Instagram".encode() not in neu:
        return fehler("Datei sieht nicht wie das rave.wien-Programm aus")
    tmp = SELF.with_name("rave_insta.neu.py"); tmp.write_bytes(neu)
    try:
        r = subprocess.run([sys.executable, str(tmp), "selbsttest"], capture_output=True, text=True, timeout=180)
        ok = r.returncode == 0 and "SELBSTTEST OK" in r.stdout
        out = (r.stderr or r.stdout).strip()[-400:]
    except Exception as e:
        ok, out = False, str(e)
    if not ok:
        tmp.unlink(missing_ok=True); return fehler(out or "Selbsttest ohne Ergebnis")
    SELF.with_name("rave_insta.bak.py").write_bytes(SELF.read_bytes())
    os.replace(tmp, SELF)
    say(f"Programm aktualisiert (Version {h})"); return True

def neu_starten():
    os.execv(sys.executable, [sys.executable, str(SELF)] + sys.argv[1:])

def passwort_aendern():
    import getpass
    pw = getpass.getpass("Neues Instagram-Passwort: ")
    if not pw or pw != getpass.getpass("Nochmal zur Kontrolle: "):
        sys.exit("Passwörter leer oder nicht gleich – nichts geändert.")
    lines = CONFIG.read_text().splitlines() if CONFIG.exists() else []
    lines = [l for l in lines if not l.startswith("IG_PASS=")] + [f"IG_PASS={pw}"]
    CONFIG.write_text("\n".join(lines) + "\n"); CONFIG.chmod(0o600)
    say("Passwort gespeichert – melde neu an …")
    client(interactive=True); say("Anmeldung gespeichert.")

def load_state():
    if STATE.exists():
        return json.loads(STATE.read_text())
    return {"gepostet": {}, "uebersprungen": {}, "start": datetime.now(timezone.utc).isoformat()}

def save_state(s):
    STATE.write_text(json.dumps(s, indent=1, ensure_ascii=False))

def fetch(url, binary=False):
    req = urllib.request.Request(url + ("&" if "?" in url else "?") + "t=" + str(int(time.time())),
                                 headers={"User-Agent": "rave.wien-pi"})
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read()
    return data if binary else json.loads(data.decode("utf-8"))

def client(interactive=False):
    from instagrapi import Client
    from instagrapi.exceptions import LoginRequired
    cfg = load_config()
    if not cfg.get("IG_USER") or not cfg.get("IG_PASS"):
        sys.exit(f"Bitte IG_USER und IG_PASS in {CONFIG} eintragen.")
    cl = Client()
    cl.delay_range = [2, 5]
    if not interactive:
        cl.challenge_code_handler = lambda *a, **k: (_ for _ in ()).throw(
            RuntimeError("Instagram verlangt einen Sicherheitscode – bitte 'python3 rave_insta.py login' von Hand ausführen."))
    if SESSION.exists():
        cl.load_settings(SESSION)
        try:
            cl.login(cfg["IG_USER"], cfg["IG_PASS"])
            cl.get_timeline_feed()  # prüft, ob die Sitzung noch gilt
            cl.dump_settings(SESSION)
            return cl
        except LoginRequired:
            log.warning("Sitzung abgelaufen – neu anmelden")
            old = cl.get_settings(); cl = Client(); cl.delay_range = [2, 5]
            cl.set_uuids(old.get("uuids", {}))
    code = cfg.get("IG_2FA_CODE") or None
    cl.login(cfg["IG_USER"], cfg["IG_PASS"], verification_code=code or "")
    cl.dump_settings(SESSION)
    return cl

import re
BILD_OK = re.compile(r"^ig/(\d{4}-\d{2}-\d{2}/\d{1,2}\.jpg|extra/[a-z0-9-]{1,40}/\d{1,2}\.(jpg|mp4))$")   # Videos nur als Extra (mit gleichnamigem .jpg als Vorschaubild)
DATUM_OK = re.compile(r"^(\d{4}-\d{2}-\d{2}|extra-[a-z0-9-]{1,40})$")   # Tagespost oder Zwischenpost (extra-…)

def pruefe(post):
    """Nimmt nur Posts an, die so aussehen, wie rave.wien sie erzeugt."""
    if not DATUM_OK.match(str(post.get("datum", ""))):
        raise ValueError("ungültiges Datum in der Warteschlange")
    bilder = post.get("bilder") or []
    if not bilder or len(bilder) > 10 or not all(isinstance(b, str) and BILD_OK.match(b) for b in bilder):
        raise ValueError("unerwartete Bildpfade in der Warteschlange")
    if not isinstance(post.get("text"), str) or len(post["text"]) > 2200:
        raise ValueError("Text fehlt oder ist zu lang")

def zu_viele(state, now):
    """True, wenn in den letzten 24 Stunden schon MAX_POSTS_24H Posts hinausgegangen sind."""
    zeiten = [datetime.fromisoformat(t) for t in state.get("zeiten", [])]
    return len([t for t in zeiten if now - t < timedelta(hours=24)]) >= MAX_POSTS_24H

def merke(state, now):
    zeiten = [t for t in state.get("zeiten", []) if now - datetime.fromisoformat(t) < timedelta(days=2)]
    state["zeiten"] = zeiten + [now.isoformat()]

def download(post):
    pruefe(post)
    folder = DL / post["datum"]; folder.mkdir(parents=True, exist_ok=True)
    paths = []
    for i, rel in enumerate(post["bilder"]):
        # angehängte Extra-Bilder heißen auch 1.jpg – eigener Name, damit sie kein Tagesbild überschreiben
        p = folder / (Path(rel).name if Path(rel).parent.name == post["datum"] or post["datum"].startswith("extra-") else f"anhang-{i + 1}{Path(rel).suffix}")
        p.write_bytes(fetch(BASE + rel, binary=True))
        if p.suffix == ".mp4":   # Vorschaubild = gleichnamiges .jpg; dient auch als Ersatz, falls das Video nicht hochgeht
            p.with_suffix(".jpg").write_bytes(fetch(BASE + rel[:-4] + ".jpg", binary=True))
        paths.append(p)
    return paths

def mp4_dauer(path):
    """Länge eines MP4 in Sekunden (aus dem mvhd-Block) – ohne moviepy/ffmpeg."""
    import struct
    b = Path(path).read_bytes(); i = b.find(b"mvhd")
    if i < 0: raise ValueError("kein mvhd im Video")
    if b[i + 4] == 1:
        ts, du = struct.unpack(">IQ", b[i + 24:i + 36])
    else:
        ts, du = struct.unpack(">II", b[i + 16:i + 24])
    return du / ts

def video_vorbereiten():
    """instagrapi braucht für Videos sonst moviepy; Maße und Länge kennen wir selbst (Vorschaubild = gleichnamiges .jpg)."""
    import instagrapi.mixins.video as V
    def analyze(path, thumbnail=None):
        from PIL import Image
        th = Path(thumbnail) if thumbnail else Path(path).with_suffix(".jpg")
        w, h = Image.open(th).size
        return w, h, mp4_dauer(path), th
    V.analyze_video = analyze

def hochladen(cl, paths, text):
    if any(p.suffix == ".mp4" for p in paths):
        try:
            video_vorbereiten()
            return cl.album_upload(paths[:10], text) if len(paths) > 1 else cl.video_upload(paths[0], text, thumbnail=paths[0].with_suffix(".jpg"))
        except Exception as e:
            if type(e).__name__ in STORY_STOPP:
                raise
            log.exception("Video-Upload fehlgeschlagen – poste stattdessen das Standbild")
            say(f"Video ging nicht hoch ({type(e).__name__}) – nehme das Standbild")
            paths = [p.with_suffix(".jpg") if p.suffix == ".mp4" else p for p in paths]
    return cl.photo_upload(paths[0], text) if len(paths) == 1 else cl.album_upload(paths[:10], text)

def publish(post, cl=None, state=None):
    paths = download(post)
    cl = cl or client()
    if post.get("nur_story") is True and post["datum"].startswith("extra-"):
        # Reine Story (z. B. „Nauti empfiehlt“): fertige 1080×1920-Bilder direkt als Story, ohne Feed-Post
        for pa in paths[:STORY_MAX_BILDER]:
            cl.photo_upload_to_story(pa.with_suffix(".jpg") if pa.suffix == ".mp4" else pa)
        return f"https://www.instagram.com/stories/{load_config().get('IG_USER', '')}/"
    text = post["text"]
    media = hochladen(cl, paths, text)
    url = f"https://www.instagram.com/p/{media.code}/"
    if state is not None and story_an() and post.get("story") is not False:
        due = story_zeit(post["datum"], datetime.now(timezone.utc), post.get("story_nach_min"), post.get("story_ab"))
        # Tagesposts: alle Event-Bilder (ohne angehängte Extra-Bilder), Zwischenposts: nur das erste Bild
        paths = [pa.with_suffix(".jpg") for pa in paths]; bilder_rel = [r[:-4] + ".jpg" if r.endswith(".mp4") else r for r in post["bilder"]]   # Story nur mit Standbildern
        # "story_mit": Bilder aus ig/extra/, die trotzdem in die Story gehören (animierte Tagesposts wie Silvester: Titel + Event-Seiten)
        mit = set(r for r in (post.get("story_mit") or []) if isinstance(r, str))
        paare = [(str(pa), rel) for pa, rel in zip(paths, bilder_rel) if "/extra/" not in rel or rel in mit] or [(str(paths[0]), bilder_rel[0])]
        if post["datum"].startswith("extra-"):
            # Zwischenpost: nur das erste Bild – außer "story_alle": true (dann alle Bilder des Posts)
            paare = [(str(pa), rel) for pa, rel in zip(paths, bilder_rel)] if post.get("story_alle") is True else paare[:1]
        paare = paare[:STORY_MAX_BILDER + (2 if mit else 0)]
        state.setdefault("stories", {})[post["datum"]] = {"pk": str(media.pk), "bild": paare[0][0], "bilder": [a for a, _ in paare],
                                                         "rel": [b for _, b in paare], "fertig": 0, "url": url,
                                                         "faellig": due.isoformat(), "status": "offen", "story_ab": post.get("story_ab")}
    return url

def story_bild(src, ziel):
    """Story-Bild 1080×1920: Postbild groß in der Mitte, dahinter unscharf und abgedunkelt. Gibt die Lage des Postbilds zurück."""
    from PIL import Image, ImageFilter, ImageDraw
    W, H = 1080, 1920
    img = Image.open(src).convert("RGB")
    k = max(W / img.width, H / img.height)
    bg = img.resize((round(img.width * k), round(img.height * k)))
    bg = bg.crop(((bg.width - W) // 2, (bg.height - H) // 2, (bg.width - W) // 2 + W, (bg.height - H) // 2 + H))
    bg = bg.filter(ImageFilter.GaussianBlur(40))
    bg = Image.blend(bg, Image.new("RGB", (W, H), (8, 9, 11)), 0.6)
    fw = 920; fh = round(img.height * fw / img.width)
    if fh > 1500: fh = 1500; fw = round(img.width * fh / img.height)
    fg = img.resize((fw, fh))
    x, y = (W - fw) // 2, (H - fh) // 2
    schatten = Image.new("L", (W, H), 0); ImageDraw.Draw(schatten).rounded_rectangle((x, y + 14, x + fw, y + fh + 14), 30, fill=170)
    bg.paste(Image.new("RGB", (W, H), (0, 0, 0)), (0, 0), schatten.filter(ImageFilter.GaussianBlur(26)))
    maske = Image.new("L", (fw, fh), 0); ImageDraw.Draw(maske).rounded_rectangle((0, 0, fw - 1, fh - 1), 28, fill=255)
    bg.paste(fg, (x, y), maske)
    bg.save(ziel, quality=92)
    return (x + fw / 2) / W, (y + fh / 2) / H, fw / W, fh / H

REDDIT_FEED = "https://www.reddit.com/r/wien/new/.rss?limit=100"
REDDIT_UA = "linux:rave.wien-pi:1.0 (r/wien Rave-Hinweise fuer rave.wien, 2x taeglich)"
REDDIT_WORT = re.compile(r"\b(raves?|raver\w*|techno\w*|tekk?no|hardtekk?|afterhour\w*|after-hour|clubbing|clubs?|fortgeh\w*|"
                         r"party|partys|parties|drum ?(?:and|&|n|'n') ?bass|dnb|psy-?trance|free ?party|open ?airs?|festival\w*|dj-?sets?)\b", re.I)

def reddit_an():
    # Aus: Reddit hat seine RSS-Feeds am 13.11.2026 abgeschaltet (Antwort 404 „Not Found“), .json braucht eine Anmeldung.
    # Einschalten nur, wenn es wieder einen offiziellen Weg ohne Anmeldung gibt: REDDIT=ja in ~/.rave-insta/config
    return load_config().get("REDDIT", "nein").lower() in ("ja", "yes", "1", "an")

def reddit_pruefen(state, now, von_hand=False):
    """Neue r/wien-Posts über Raves → eine Mail mit Links. Läuft je einmal ab 9 und ab 19 Uhr (Wiener Zeit)."""
    if not reddit_an() and not von_hand:
        return
    w = now.astimezone(); h = w.hour
    slot = w.strftime("%Y-%m-%d") + ("-abend" if h >= 19 else "-frueh" if h >= 9 else "")
    if not von_hand and (h < 9 or state.get("reddit_slot") == slot):
        return
    import xml.etree.ElementTree as ET, html as _html
    req = urllib.request.Request(REDDIT_FEED, headers={"User-Agent": REDDIT_UA, "Accept": "application/atom+xml,application/xml;q=0.9,*/*;q=0.5"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            roh = r.read(3_000_000)
    except Exception as e:   # gesperrt (403/429) oder offline: nicht umgehen, nur vermerken und beim nächsten Termin wieder probieren
        log.error(f"Reddit nicht erreichbar: {e}"); say(f"Reddit: nicht erreichbar ({e})")
        state["reddit_slot"] = slot; return
    state["reddit_slot"] = slot
    ns = {"a": "http://www.w3.org/2005/Atom"}
    gesehen = state.setdefault("reddit_gesehen", [])
    neu = []
    for e in ET.fromstring(roh).findall("a:entry", ns):
        pid = (e.findtext("a:id", "", ns) or "").strip()
        titel = _html.unescape(e.findtext("a:title", "", ns) or "").strip()
        link = (e.find("a:link", ns).get("href") if e.find("a:link", ns) is not None else "")
        inhalt = re.sub(r"<[^>]+>", " ", _html.unescape(e.findtext("a:content", "", ns) or ""))
        zeit = e.findtext("a:published", "", ns) or e.findtext("a:updated", "", ns) or ""
        try:
            alt = now - datetime.fromisoformat(zeit.replace("Z", "+00:00")) > timedelta(days=3)
        except Exception:
            alt = False
        if not pid or pid in gesehen or alt:
            continue
        m = REDDIT_WORT.search(titel) or REDDIT_WORT.search(inhalt)
        if m:
            neu.append((titel, link, zeit[:16].replace("T", " "), m.group(0)))
            gesehen.append(pid)
    del gesehen[:-500]
    if not neu:
        say("Reddit: keine neuen Rave-Posts auf r/wien"); return
    text = "Neue Posts auf r/wien, in denen es um Raves/Techno/Fortgehen gehen könnte:\n\n" + "\n\n".join(
        f"• {t}\n  {l}\n  ({z} UTC, Stichwort „{k}“)" for t, l, z, k in neu) + \
        "\n\nDer Pi schaut zweimal am Tag nach (ab 9 und ab 19 Uhr). Abschalten: REDDIT=nein in ~/.rave-insta/config"
    mail(f"🔊 r/wien: {len(neu)} neue{'r' if len(neu) == 1 else ''} Post{'s' if len(neu) > 1 else ''} über Raves", text)
    say(f"Reddit: {len(neu)} neue Rave-Posts → Mail")

def reddit_testmail(state):
    """Einmalig nach dem Update: die 5 neuesten r/wien-Posts mailen, damit man sieht, dass der Zugriff auf Reddit klappt."""
    import xml.etree.ElementTree as ET, html as _html
    req = urllib.request.Request(REDDIT_FEED, headers={"User-Agent": REDDIT_UA, "Accept": "application/atom+xml,application/xml;q=0.9,*/*;q=0.5"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            roh = r.read(3_000_000); status = r.status
        ns = {"a": "http://www.w3.org/2005/Atom"}
        es = ET.fromstring(roh).findall("a:entry", ns)
        zeilen = []
        for e in es[:5]:
            l = e.find("a:link", ns)
            zeilen.append(f"• {_html.unescape(e.findtext('a:title', '', ns) or '').strip()}\n  {l.get('href') if l is not None else ''}")
        ok = mail("✅ rave.wien Pi: Reddit-Zugriff funktioniert",
                  f"Test (einmalig): Der Pi hat r/wien erreicht (HTTP {status}, {len(es)} Posts im Feed).\nDie 5 neuesten Posts:\n\n" + "\n\n".join(zeilen) +
                  "\n\nAb jetzt kommt nur noch eine Mail, wenn es um Raves geht (ab 9 und ab 19 Uhr).")
        say(f"Reddit-Test: OK (HTTP {status}, {len(es)} Posts) – Mail {'verschickt' if ok else 'NICHT verschickt'}")
    except Exception as e:
        mail("⚠️ rave.wien Pi: Reddit-Zugriff klappt nicht",
             f"Test (einmalig): Der Pi konnte r/wien nicht abrufen.\nFehler: {e}\n\nAdresse: {REDDIT_FEED}\n"
             "Der Pi umgeht keine Sperre. Claude kann sich das anschauen, wenn du ihm diese Mail schickst.")
        say(f"Reddit-Test: FEHLER {e}")
    state["reddit_test"] = VERSION

def story_an():
    return load_config().get("STORY", "ja").lower() not in ("nein", "no", "0", "aus")

def story_zeit(datum, now, nach_min=None, story_ab=None):
    """Wann die Story fällig ist: Steht im Post "story_ab" (seit 18.12.2026: Tagesposts am Posttag um 16 Uhr), gilt diese Zeit
    (+0–10 Minuten; schon vorbei → in 1–3 Minuten). Sonst: Tagespost → kurz nach Mitternacht am Veranstaltungstag, sonst kurz nach dem Post.
    nach_min = [von, bis] Minuten nach dem Post (nur Zwischenposts, z. B. [170, 200] = rund 3 Stunden später)."""
    if story_ab:
        try:
            t = datetime.fromisoformat(str(story_ab).replace("Z", "+00:00")).astimezone(timezone.utc)
            return t + timedelta(minutes=random.randint(0, 10)) if t > now else now + timedelta(minutes=random.randint(1, 3))
        except Exception:
            pass
    if nach_min and datum.startswith("extra-"):
        try:
            lo, hi = int(nach_min[0]), int(nach_min[1])
            if 1 <= lo <= hi <= 24 * 60:
                return now + timedelta(minutes=random.randint(lo, hi))
        except Exception:
            pass
    if DATUM_OK.match(datum) and not datum.startswith("extra-"):
        try:
            from zoneinfo import ZoneInfo
            tz = ZoneInfo("Europe/Vienna")
        except Exception:
            tz = now.astimezone().tzinfo
        try:
            y, m, d = (int(x) for x in datum.split("-"))
            ziel = datetime(y, m, d, STORY_MORGEN[0], STORY_MORGEN[1], tzinfo=tz) + timedelta(minutes=random.randint(0, STORY_MORGEN[2]))
            if ziel > now:
                return ziel.astimezone(timezone.utc)
        except Exception:
            pass
    return now + timedelta(minutes=random.randint(*STORY_NACH_MIN))

def stories_planen(queue, state, now):
    """Ändert sich "story_ab" eines schon geposteten Tags in der Warteschlange (z. B. „Story jetzt posten“), wird die offene Story neu angesetzt."""
    for p in queue.get("posts", []):
        d, ab = p.get("datum"), p.get("story_ab")
        s = state.get("stories", {}).get(d)
        if ab and s and s.get("status") == "offen" and not s.get("fertig") and s.get("story_ab") != ab:
            due = story_zeit(d, now, None, ab); s["faellig"] = due.isoformat(); s["story_ab"] = ab; s["versuche"] = 0
            say(f"{d}: Story neu angesetzt (ca. {due.astimezone().strftime('%H:%M')})")

def stories_nachholen(state, now):
    """Posts für kommende Tage, die noch keine Story haben (z. B. vor Einführung der Story gepostet), bekommen eine."""
    if not story_an():
        return
    heute = now.astimezone().strftime("%Y-%m-%d")
    for d, url in state.get("gepostet", {}).items():
        if DATUM_OK.match(d) and not d.startswith("extra-") and d >= heute and d not in state.setdefault("stories", {}) and "/p/" in str(url):
            due = story_zeit(d, now)
            state["stories"][d] = {"code": url.split("/p/")[1].strip("/"), "bild": str(DL / d / "1.jpg"), "url": url,
                                   "faellig": due.isoformat(), "status": "offen"}
            say(f"{d}: Story wird nachgeholt (ca. {due.astimezone().strftime('%H:%M')})")

def story_abgelaufen(d, s, now):
    """Eine Story wird nur nachgeholt, solange ihr Tag noch läuft: Tagespost bis Ende des Veranstaltungstags (Wiener Zeit),
    Zwischenpost bis Ende des Tags, an dem sie fällig war. Danach wäre sie veraltet (z. B. Internet über Nacht aus)."""
    try:
        from zoneinfo import ZoneInfo
        tz = ZoneInfo("Europe/Vienna")
    except Exception:
        tz = timezone(timedelta(hours=1))
    heute = now.astimezone(tz).strftime("%Y-%m-%d")
    tag_der_story = d if DATUM_OK.match(d) and not d.startswith("extra-") else datetime.fromisoformat(s["faellig"]).astimezone(tz).strftime("%Y-%m-%d")
    return heute > tag_der_story

def stories_faellig(state, now):
    for d, s in state.get("stories", {}).items():
        if s.get("status") == "offen" and story_abgelaufen(d, s, now):
            s["status"] = "abgelaufen" if not s.get("rel") else "gepostet"
            say(f"{d}: Story nicht mehr nachgeholt – ihr Tag ist schon vorbei")
    return [(d, s) for d, s in state.get("stories", {}).items()
            if s.get("status") == "offen" and datetime.fromisoformat(s["faellig"]) <= now]

def story_posten(cl, d, s, state):
    """Postet das nächste Bild der Story-Serie (eines pro Lauf; das nächste ist frühestens 2–6 Minuten später fällig)."""
    from instagrapi.types import StoryMedia
    bilder = s.get("bilder") or [s["bild"]]
    rel = s.get("rel") or [f"ig/{d}/1.jpg"]
    i = s.get("fertig", 0)
    if datetime.now(timezone.utc) - datetime.fromisoformat(s["faellig"]) > STORY_AUFGEBEN or s.get("versuche", 0) >= 3:
        s["status"] = "aufgegeben" if i == 0 else "gepostet"; say(f"{d}: Story aufgegeben" + (f" nach {i} von {len(bilder)} Bildern" if i else "")); return
    s["versuche"] = s.get("versuche", 0) + 1
    try:
        src = Path(bilder[i])
        if not src.exists():  # Bild nicht mehr lokal → von rave.wien holen
            src.parent.mkdir(parents=True, exist_ok=True); src.write_bytes(fetch(BASE + rel[min(i, len(rel) - 1)], binary=True))
        ziel = src.with_name(f"story-{i + 1}.jpg")
        pk = int(s.get("pk") or cl.media_pk_from_code(s["code"]))
        cx, cy, w, h = story_bild(src, ziel)
        cl.photo_upload_to_story(ziel, medias=[StoryMedia(media_pk=pk, user_id=cl.user_id, x=cx, y=cy, width=w, height=h)])
        i += 1; s["fertig"] = i; s["versuche"] = 0
        jetzt = datetime.now(timezone.utc)
        if i < len(bilder):
            s["faellig"] = (jetzt + timedelta(minutes=random.randint(*STORY_ABSTAND_MIN))).isoformat()
            say(f"{d}: Story {i}/{len(bilder)} gepostet"); return
        s["status"] = "gepostet"; s["gepostet"] = jetzt.isoformat()
        say(f"{d}: Story gepostet" + (f" ({i} Bilder)" if i > 1 else ""))
        mail(f"📱 rave.wien hat die Story gepostet: {tag(d)}",
             f"Der Post für {tag(d)} wurde gerade zusätzlich als Story geteilt" + (f" – {i} Bilder" if i > 1 else "") +
             f".\n\nPost: {s.get('url')}\nStory: https://www.instagram.com/stories/{load_config().get('IG_USER', '')}/",
             [Path(b).with_name(f"story-{k + 1}.jpg") for k, b in enumerate(bilder)])
    except Exception as e:
        log.exception("Fehler bei der Story"); say(f"{d}: Story-FEHLER {e}")
        if type(e).__name__ in STORY_STOPP or any(x in str(e).lower() for x in ("challenge", "feedback_required", "please wait", "spam")):
            s["status"] = "gepostet" if i else "aufgegeben"; s["abbruch"] = type(e).__name__
            problem_mail(state, f"story {d}", f"⚠️ rave.wien: Story für {tag(d)} abgebrochen",
                         f"Instagram hat beim Teilen als Story gebremst oder will eine Bestätigung ({type(e).__name__}):\n\n{e}\n\n"
                         f"Deshalb hört der Pi für diesen Tag mit der Story auf ({i} von {len(bilder)} Bildern sind online). Der Post selbst bleibt online.\n"
                         "Falls Instagram eine Bestätigung will: in der Instagram-App anmelden und bestätigen, danach am Pi:  ~/rave-insta/rave login")
            return
        problem_mail(state, f"story {d}", f"⚠️ rave.wien: Story für {tag(d)} fehlgeschlagen",
                     f"Der Post ist online ({s.get('url')}), aber das Teilen als Story hat nicht geklappt:\n\n{e}\n\n"
                     f"Der Pi versucht es noch höchstens zweimal (alle 10 Minuten) und gibt die Story dann auf – der Post selbst bleibt online.")

def gepostet_mail(p, url):
    n = len(p["bilder"])
    mail(f"📸 rave.wien hat gepostet: {tag(p['datum'])}",
         (f"Auf Instagram ist gerade der {tag(p['datum'])} erschienen.\n\n" if p["datum"].startswith("extra-") else
          f"Auf Instagram ist gerade der Post für {tag(p['datum'])} erschienen ({p.get('events', '?')} Events, {n} Bild{'er' if n != 1 else ''}).\n\n")
         + f"{url}\n\n——— Text des Posts ———\n\n{p['text']}",
         sorted(x for x in (DL / p["datum"]).glob("*.jpg") if not x.name.startswith("story-"))[:10])

def due_posts(queue, state, now):
    out = []
    start = datetime.fromisoformat(state.get("start"))
    for p in queue.get("posts", []):
        at = datetime.fromisoformat(p["posten_ab"]); eff = wann(p)
        d = p["datum"]
        if d in state["gepostet"]:
            continue
        if d in state["uebersprungen"]:
            if p["posten_ab"] in state["uebersprungen"][d]:
                continue
            del state["uebersprungen"][d]   # Post wurde auf einen neuen Zeitpunkt gelegt → neue Chance
            say(f"{d}: neu angesetzt auf {p['posten_ab']}")
        if eff > now:
            continue
        if at < start or now - eff > MAX_VERSPAETUNG:
            state["uebersprungen"][d] = f"verpasst (fällig {p['posten_ab']})"
            say(f"{d}: übersprungen – war fällig {p['posten_ab']}")
            if at >= start:  # nur melden, wenn der Pi den Termin wirklich verpasst hat (nicht bei alten Posts nach der Einrichtung)
                problem_mail(state, f"verpasst {d} {p['posten_ab']}", f"⚠️ rave.wien: Post für {tag(d)} verpasst",
                             f"Der Instagram-Post für {tag(d)} war fällig um {p['posten_ab']} und ist mehr als 6 Stunden überfällig – er wird nicht mehr automatisch gepostet.\n"
                             f"War der Pi aus oder offline?\n\nVon Hand nachholen: ~/rave-insta/rave jetzt {d}")
            continue
        out.append(p)
    return out


# ---------------------------------------------------------------- Abruf (Hauptsuche vom Heimanschluss aus)
RAW = "https://raw.githubusercontent.com/ravewien/rave.wien/"
GIT_ZIEL = "git@github.com:ravewien/rave.wien.git"
DEPLOY_KEY = HOME / "github_key"
ABRUF_AB = (5, 25)                 # Wiener Zeit
ABRUF_BIS = 12                     # danach heute nicht mehr anfangen
ABRUF_LOCK = HOME / "abruf.lock"
IG_PRO_TAG = 0   # Instagram zeigt ohne Anmeldung keine Profilbilder – vorerst aus
IG_PAUSE_S = (25, 60)
UA_WEB = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
SCHUTZ = re.compile(r"just a moment|cf-chl|captcha|one moment, please|attention required", re.I)

def wien_jetzt():
    try:
        from zoneinfo import ZoneInfo
        return datetime.now(ZoneInfo("Europe/Vienna"))
    except Exception:
        return datetime.now()

def schluessel_anlegen():
    if not DEPLOY_KEY.exists():
        subprocess.run(["ssh-keygen", "-q", "-t", "ed25519", "-N", "", "-C", "rave.wien-pi", "-f", str(DEPLOY_KEY)], check=True)
        DEPLOY_KEY.chmod(0o600)
    return Path(str(DEPLOY_KEY) + ".pub").read_text().strip()

def schluessel_text(pub):
    return ("Damit der Pi seine Abrufe bei GitHub ablegen kann, braucht er einmalig einen Schreib-Schlüssel:\n\n"
            "1. https://github.com/ravewien/rave.wien/settings/keys/new öffnen\n"
            "2. Title: rave.wien Pi\n"
            "3. Key: diese Zeile komplett einfügen:\n\n" + pub + "\n\n"
            "4. Haken bei „Allow write access“ setzen → Add key.\n\n"
            "Der private Teil bleibt nur auf dem Pi (" + str(DEPLOY_KEY) + ").")

def abruf_starten():
    """Im normalen Lauf: täglichen Abruf einmal im Hintergrund starten; sonst offene Aufträge abarbeiten (blockiert das Posten nicht)."""
    w = wien_jetzt(); heute = w.strftime("%Y-%m-%d"); a = lade_a()
    if a.get("abruf_tag") != heute and ABRUF_AB <= (w.hour, w.minute) and w.hour < ABRUF_BIS:
        a["abruf_tag"] = heute; speichere_a(a)
        hintergrund("abruf"); say("Abruf im Hintergrund gestartet"); return
    if DEPLOY_KEY.exists() and auftraege_offen(a):
        hintergrund("auftrag")

BROWSER_MAX = 40   # Seiten pro Abruf, die zusätzlich im Browser versucht werden (Ersatz für den Laptop-Lauf)

def _hole(url, timeout=25, binary=False):
    """Ein Abruf ohne Cookies (jedes Mal frisch, keine Anmeldung)."""
    req = urllib.request.Request(url, headers={"User-Agent": UA_WEB, "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
                                               "Accept-Language": "de-AT,de;q=0.9,en;q=0.8"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read(4_000_000); st = r.status; typ = r.headers.get("content-type", ""); final = r.geturl()
    except urllib.error.HTTPError as e:
        return e.code, "", b"" if binary else "", url
    if binary:
        return st, typ, data, final
    cs = "utf-8"
    m = re.search(r"charset=([\w-]+)", typ)
    if m: cs = m.group(1)
    return st, typ, data.decode(cs, errors="replace"), final

def _slug(u):
    return re.sub(r"[^a-zA-Z0-9.-]+", "_", re.sub(r"^https?://", "", u))[:120]

def seiten_abrufen(urls, ordner, merken=False):
    import threading
    from concurrent.futures import ThreadPoolExecutor
    from urllib.parse import urlparse
    (ordner / "seiten").mkdir(parents=True, exist_ok=True)
    letzt = {}; sperre = threading.Lock(); idx = []
    heute = wien_jetzt().strftime("%Y-%m-%d"); alt = {}; neu = {}
    if merken:
        try: alt = json.loads(HASHES.read_text())
        except Exception: alt = {}
    def eins(i_u):
        i, u = i_u; h = urlparse(u).netloc
        with sperre:
            t = max(time.time(), letzt.get(h, 0) + 1.5); letzt[h] = t
        if t > time.time(): time.sleep(t - time.time())
        st, typ, body, err = 0, "", "", ""
        try:
            st, typ, body, _ = _hole(u)
            if st >= 400: err = f"HTTP {st}"
            elif SCHUTZ.search(body[:20000]) and len(body) < 60000: err = "Schutzseite (Cloudflare/Captcha)"
            elif not body: err = "leer"
        except Exception as e:
            err = "Zeitüberschreitung" if "timed out" in str(e) else str(e)[:120]
        f = ""; ge = ""
        if not err and merken:
            h = finger(body); v = alt.get(u); ge = v[1] if v and v[0] == h else heute
            with sperre: neu[u] = [h, ge]
        elif merken and u in alt:
            with sperre: neu[u] = alt[u]
        if not err:
            f = f"{i:04d}_{_slug(u)}.html"
            (ordner / "seiten" / f).write_text(f"ADRESSE: {u}\nABGERUFEN: {datetime.now(timezone.utc).isoformat()}\nTYP: {typ}\n\n{body}", encoding="utf-8")
        with sperre:
            idx.append([u, str(st), str(len(body)), f, err, ge])
    with ThreadPoolExecutor(6) as ex:
        list(ex.map(eins, enumerate(urls, 1)))
    # Ersatz für den Laptop-Lauf (vom Betreiber am 14.12.2026 gewünscht): Seiten, die ohne Browser scheitern (406, Zeitüberschreitung,
    # Verbindungsfehler, leer), einmal in einem frischen Browser ohne Cookies öffnen. NICHT bei Schutzseiten/Captcha, 404, ra.co, Instagram –
    # zeigt der Browser eine Schutzseite, wird sie verworfen (nichts umgehen). Höchstens BROWSER_MAX Seiten pro Abruf, nacheinander.
    nb = 0
    for r in idx:
        u, err = r[0], r[4]
        if not err or nb >= BROWSER_MAX or "Schutzseite" in err or err == "HTTP 404" or re.search(r"(^|\.)(ra\.co|instagram\.com|facebook\.com)$", urlparse(u).netloc): continue
        nb += 1; time.sleep(3)
        try: body = browser_dom(u, 5000) or ""
        except Exception: body = ""
        if not body or (SCHUTZ.search(body[:20000]) and len(body) < 60000): continue
        f = f"{idx.index(r)+1:04d}_b_{_slug(u)}.html"
        (ordner / "seiten" / f).write_text(f"ADRESSE: {u}\nABGERUFEN: {datetime.now(timezone.utc).isoformat()}\nTYP: text/html (Browser)\n\n{body}", encoding="utf-8")
        r[1], r[2], r[3], r[4] = "200", str(len(body)), f, ""
        if merken: neu[u] = [finger(body), heute]
    if nb: say(f"Browser-Ersatz: {nb} Seiten versucht, {sum(1 for r in idx if r[3].count('_b_'))} gelesen")
    idx.sort(key=lambda r: (r[3], r[0]))
    (ordner / "index.tsv").write_text("adresse\tstatus\tzeichen\tdatei\tfehler\tgeaendert\n" + "\n".join("\t".join(r) for r in idx) + "\n", encoding="utf-8")
    if merken: HASHES.write_text(json.dumps(neu))
    ok = sum(1 for r in idx if not r[4]); return ok, len(idx) - ok, sum(1 for r in idx if r[5] == heute)

def ig_bild_aus_html(html):
    """Profilbild-Adresse aus der Instagram-Seite: og:image, sonst eingebettete Daten (profile_pic_url, Pfad …-19/ = Profilbild)."""
    if not html: return None
    m = (re.search(r'<meta[^>]+property="og:image"[^>]+content="([^"]+)"', html) or re.search(r'<meta[^>]+content="([^"]+)"[^>]+property="og:image"', html))
    if m: return m.group(1).replace("&amp;", "&")
    for pat in (r'<img[^>]+alt="[^"]*(?:profile picture|Profilbild)[^"]*"[^>]+src="([^"]+)"', r'<img[^>]+src="([^"]+)"[^>]+alt="[^"]*(?:profile picture|Profilbild)[^"]*"',
                r'src="(https://[^"]+?/v/t51\.\d+-19/[^"]+)"',
                r'"profile_pic_url_hd"\s*:\s*"([^"]+)"', r'"profile_pic_url"\s*:\s*"([^"]+)"', r'"(https:\\/\\/[^"]+?\\/v\\/t51\.\d+-19\\/[^"]+?)"'):
        m = re.search(pat, html)
        if m:
            u = m.group(1).encode().decode("unicode_escape") if "\\u" in m.group(1) else m.group(1)
            return u.replace("\\/", "/").replace("&amp;", "&")
    return None

BROWSER_INFO = ""

def browser_dom(url, warten_ms=6000):
    """Seite in einem frischen Browser ohne Cookies öffnen und das fertige HTML zurückgeben (None = ging nicht).
    Bevorzugt Playwright (eigener, getesteter Chromium, sonst das System-Chromium); sonst Chromium per Kommandozeile."""
    global BROWSER_INFO
    try:
        from playwright.sync_api import sync_playwright
    except ImportError:
        return browser_dom_cli(url, warten_ms)
    import shutil
    args = ["--disable-gpu", "--disable-extensions", "--no-first-run", "--disable-background-networking", "--mute-audio"]
    systeme = [None] + [x for x in ["/usr/lib/chromium/chromium", shutil.which("chromium")] if x and os.path.exists(x)]
    fehler = []
    try:
        with sync_playwright() as pw:
            for exe in systeme:
                try:
                    br = pw.chromium.launch(headless=True, executable_path=exe, args=args)
                except Exception as e:
                    fehler.append(f"{exe or 'Playwright-Chromium'}: {str(e).splitlines()[0][:120]}"); continue
                try:
                    ctx = br.new_context(user_agent=UA_WEB, locale="de-AT", viewport={"width": 1280, "height": 900})   # frisch: keine Cookies
                    pg = ctx.new_page(); pg.route("**/*", lambda r: r.abort() if r.request.resource_type in ("image", "media", "font") else r.continue_())
                    pg.goto(url, wait_until="domcontentloaded", timeout=45000); pg.wait_for_timeout(warten_ms)
                    html = pg.content(); BROWSER_INFO = f"Playwright ({exe or 'eigener Chromium'})"; return html
                except Exception as e:
                    fehler.append(f"{exe or 'Playwright-Chromium'}: {str(e).splitlines()[0][:160]}")
                finally:
                    try: br.close()
                    except Exception: pass
    except Exception as e:
        fehler.append(str(e).splitlines()[0][:160])
    BROWSER_INFO = "Playwright: " + " | ".join(fehler); return None

def browser_dom_cli(url, warten_ms=6000):
    """Seite in einem frischen, kopflosen Chromium öffnen (eigenes leeres Profil, keine Cookies, danach gelöscht)
    und das fertige HTML zurückgeben. Immer nur ein Browser gleichzeitig (2 GB RAM). None, wenn kein Chromium da ist."""
    import shutil, tempfile
    global BROWSER_INFO
    exe = next((x for x in [shutil.which("chromium"), shutil.which("chromium-browser"), "/usr/bin/chromium", "/usr/bin/chromium-browser",
                            "/usr/lib/chromium/chromium", "/usr/lib/chromium-browser/chromium-browser", "/usr/lib/chromium/chrome"]
                if x and os.path.isfile(x) and os.access(x, os.X_OK)), None)
    if not exe:
        BROWSER_INFO = "nicht installiert"; return None
    BROWSER_INFO = exe
    prof = tempfile.mkdtemp(prefix="rave-chr-", dir="/dev/shm" if Path("/dev/shm").exists() else None)
    try:
        import signal
        pr = subprocess.Popen([exe, "--headless=new", "--disable-gpu", "--no-first-run", "--no-default-browser-check", "--mute-audio",
                            "--disable-extensions", "--disable-background-networking", "--blink-settings=imagesEnabled=false",
                            f"--user-data-dir={prof}", f"--virtual-time-budget={warten_ms}", "--window-size=1280,900",
                            "--lang=de-AT", f"--user-agent={UA_WEB}", "--dump-dom", url], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, start_new_session=True)
        t0 = time.time()
        try:
            out, err = pr.communicate(timeout=60)
        except subprocess.TimeoutExpired:
            os.killpg(pr.pid, signal.SIGKILL); pr.communicate(); BROWSER_INFO = f"{exe}: Zeitüberschreitung (60 s)"; log.warning(f"Browser {url}: Zeitüberschreitung"); return None
        BROWSER_INFO = f"{exe}: Rückgabe {pr.returncode}, {int(time.time()-t0)} s" + ("" if out else " – keine Ausgabe; Meldung: " + " | ".join((err or "").strip().splitlines()[-3:])[:400])
        return out or None
    except Exception as e:
        log.warning(f"Browser {url}: {e}"); return None
    finally:
        shutil.rmtree(prof, ignore_errors=True)

def ig_bilder(liste, ordner, state):
    """Instagram-Profilbilder ohne Anmeldung (keine Cookies, nicht das rave.wien-Konto).
    Erst einfacher Abruf; liefert der kein Profilbild, ein frischer Chromium ohne Cookies. Hört beim ersten Zeichen von Bremsen
    oder nach 3 Profilen ohne Bild hintereinander für heute auf."""
    from PIL import Image
    import io
    erl = state.setdefault("ig_bilder", {}); heute = wien_jetzt().strftime("%Y-%m-%d")
    # Fehlversuche nach 14 Tagen erneut probieren
    for h, v in list(erl.items()):
        if " " in v and v[:10] < (datetime.now() - timedelta(days=14)).strftime("%Y-%m-%d"): del erl[h]
    offen = [x for x in liste if x.get("h") and x["h"] not in erl][:IG_PRO_TAG]
    (ordner / "ig").mkdir(parents=True, exist_ok=True); n = 0; meta = {}; leer = 0
    og = lambda t, p: (re.search(r'<meta[^>]+property="og:' + p + r'"[^>]+content="([^"]+)"', t or "") or re.search(r'<meta[^>]+content="([^"]+)"[^>]+property="og:' + p + '"', t or ""))
    for k, x in enumerate(offen):
        if k: time.sleep(random.uniform(*IG_PAUSE_S))
        h = x["h"]; url = f"https://www.instagram.com/{h}/"
        try:
            st, typ, html, final = _hole(url)
        except Exception as e:
            say(f"Instagram {h}: {e} – für heute Schluss"); break
        if st in (429, 401, 403) or "/challenge" in final:
            say(f"Instagram bremst (HTTP {st}) – für heute Schluss"); break
        if st == 404:
            erl[h] = heute + " fehlt"; continue
        bild = ig_bild_aus_html(html)
        if not bild:
            dom = browser_dom(url)
            if dom and ("/challenge" in dom[:3000]):
                say("Instagram verlangt eine Prüfung – für heute Schluss"); break
            bild = ig_bild_aus_html(dom); html = dom or html
        if not bild:
            if "Seite ist leider nicht verfügbar" in (html or "") or "isn't available" in (html or ""):
                erl[h] = heute + " fehlt"; continue
            erl[h] = heute + " kein-bild"; leer += 1
            say(f"Instagram {h}: kein Profilbild gefunden")
            if leer >= 3:
                say("3 Profile hintereinander ohne Bild – für heute Schluss"); break
            continue
        leer = 0
        try:
            st2, _, data, _ = _hole(bild, binary=True)
            im = Image.open(io.BytesIO(data)).convert("RGB")
            if min(im.size) < 100: raise ValueError("zu klein")
            im.thumbnail((320, 320)); im.save(ordner / "ig" / f"{h}.jpg", "JPEG", quality=88)
            t = og(html, "title")
            meta[h] = {"name": x.get("name"), "titel": t.group(1) if t else ""}
            erl[h] = heute; n += 1
        except Exception as e:
            erl[h] = heute + " fehler"; log.warning(f"Instagram-Bild {h}: {e}")
    (ordner / "ig" / "index.json").write_text(json.dumps(meta, ensure_ascii=False, indent=1), encoding="utf-8")
    speichere_a(state); return n

def verschluesseln(daten, pem):
    """Gleiches Format wie abruf-krypt.js (RWA1: RSA-OAEP-SHA256 + AES-256-GCM)."""
    from Cryptodome.PublicKey import RSA
    from Cryptodome.Cipher import PKCS1_OAEP, AES
    from Cryptodome.Hash import SHA256
    key = os.urandom(32); iv = os.urandom(12)
    c = AES.new(key, AES.MODE_GCM, nonce=iv); enc, tag = c.encrypt_and_digest(daten)
    ek = PKCS1_OAEP.new(RSA.import_key(pem), hashAlgo=SHA256).encrypt(key)
    return b"RWA1" + len(ek).to_bytes(2, "big") + ek + iv + tag + enc

ABRUF_STATE = HOME / "abruf_state.json"     # eigener Merkzettel des Abrufs – der Abruf fasst state.json (Posts) NIE an
HASHES = HOME / "abruf_hash.json"           # Fingerabdruck je Seite: erkennt, was sich seit dem letzten Abruf geändert hat
AUFTRAG_MAX_URLS = 40
AUFTRAG_MAX_ALTER = timedelta(hours=3)
NIE_ABRUFEN = re.compile(r"(^|\.)(ra\.co|instagram\.com|facebook\.com|fb\.me|tiktok\.com)$")

def lade_a():
    try: return json.loads(ABRUF_STATE.read_text())
    except Exception: return {}

def speichere_a(a):
    ABRUF_STATE.write_text(json.dumps(a, indent=1, ensure_ascii=False))

def finger(html):
    """Fingerabdruck des sichtbaren Texts (ohne Skripte, Tags, Leerraum) – ändert sich nur, wenn sich der Inhalt ändert."""
    t = re.sub(r"(?is)<(script|style|noscript|svg|template|iframe)\b.*?</\1>", " ", html)
    t = re.sub(r"(?s)<!--.*?-->", " ", t); t = re.sub(r"<[^>]+>", " ", t)
    return hashlib.sha1(re.sub(r"\s+", " ", t).lower().encode("utf-8", "replace")).hexdigest()[:16]

def arbeitsordner():
    """Zwischendateien im Arbeitsspeicher (/dev/shm), wenn dort genug Platz ist – schont die SD-Karte. Wird nach dem Lauf gelöscht."""
    import tempfile, shutil
    for alt in list(Path("/dev/shm").glob("rave-abruf-*")) + list(Path(tempfile.gettempdir()).glob("rave-abruf-*")):
        try:
            if time.time() - alt.stat().st_mtime > 6 * 3600: shutil.rmtree(alt, ignore_errors=True)   # Reste abgebrochener Läufe
        except OSError: pass
    try:
        if shutil.disk_usage("/dev/shm").free > 400 * 1024 * 1024:
            return tempfile.TemporaryDirectory(prefix="rave-abruf-", dir="/dev/shm")
    except Exception: pass
    return tempfile.TemporaryDirectory(prefix="rave-abruf-")

def ablegen(roh, ziel, status, branch, a):
    """Verschlüsselt den Ordner roh, legt ihn mit status.json im GitHub-Branch ab. True = geklappt."""
    import tarfile, io
    pub = schluessel_anlegen()
    pem = fetch(RAW + "main/.github/abruf/abruf-public.pem", binary=True)
    (roh / "status.json").write_text(json.dumps(status))
    buf = io.BytesIO()
    with tarfile.open(fileobj=buf, mode="w:gz") as tf:
        tf.add(roh, arcname=".")
    (ziel / "abruf.enc").write_bytes(verschluesseln(buf.getvalue(), pem))
    (ziel / "status.json").write_text(json.dumps(status, indent=1))
    g = lambda *x: subprocess.run(["git", *x], cwd=ziel, capture_output=True, text=True, timeout=300,
                                  env={**os.environ, "GIT_SSH_COMMAND": f"ssh -i {DEPLOY_KEY} -o IdentitiesOnly=yes -o StrictHostKeyChecking=accept-new"})
    g("init", "-q", "-b", branch); g("config", "user.name", "rave.wien Pi"); g("config", "user.email", "pi@rave.wien")
    g("add", "-A"); g("commit", "-q", "-m", f"Pi-Abruf {status['zeit'][:16]}")
    r = g("push", "-q", "-f", GIT_ZIEL, f"HEAD:refs/heads/{branch}")
    if r.returncode == 0:
        return True
    say(f"Ablegen bei GitHub fehlgeschlagen: {r.stderr.strip()[-200:]}")
    if any(w in r.stderr.lower() for w in ("denied", "permission", "publickey")):
        problem_mail(a, "abruf schluessel", "🔑 rave.wien Pi: einmalig Schlüssel bei GitHub eintragen", schluessel_text(pub))
    else:
        problem_mail(a, "abruf push " + wien_jetzt().strftime("%Y-%m-%d"), "⚠️ rave.wien Pi: Abruf nicht abgelegt", r.stderr.strip()[-600:])
    return False

def _sperre():
    if ABRUF_LOCK.exists():
        try:
            os.kill(int(ABRUF_LOCK.read_text()), 0); return False
        except Exception:
            pass
    ABRUF_LOCK.write_text(str(os.getpid())); return True

def abruf():
    """Täglicher Voll-Abruf. Läuft als eigener Prozess; merkt sich alles in abruf_state.json (nicht in state.json)."""
    import shutil
    if not _sperre():
        say("Abruf läuft schon"); return
    a = lade_a()
    try:
        if not shutil.which("git"):
            problem_mail(a, "abruf git", "⚠️ rave.wien Pi: git fehlt", "Für den täglichen Abruf braucht der Pi das Programm git.\n\nBitte einmal am Pi ausführen:  sudo apt install -y git")
            return
        auftrag = fetch(RAW + "abruf/adressen.json")
        t0 = time.time()
        with arbeitsordner() as td:
            td = Path(td); roh = td / "roh"; roh.mkdir(); ziel = td / "br"; ziel.mkdir()
            ok, fehler, geaendert = seiten_abrufen(auftrag.get("urls", []), roh, merken=True)
            n_ig = ig_bilder(auftrag.get("ig", []), ziel, a)
            status = {"zeit": datetime.now(timezone.utc).isoformat(), "quelle": "Raspberry Pi", "version": VERSION, "adressen": ok + fehler,
                      "ok": ok, "fehler": fehler, "geaendert": geaendert, "ig_bilder": n_ig, "dauer_s": int(time.time() - t0)}
            if not ablegen(roh, ziel, status, "abruf-pi", a):
                return
        say(f"Abruf fertig: {ok} Seiten ok ({geaendert} geändert), {fehler} Fehler, {n_ig} Instagram-Bilder, {status['dauer_s']} s")
        a["abruf_ok"] = status["zeit"]
    finally:
        ABRUF_LOCK.unlink(missing_ok=True); speichere_a(a)

def auftraege_offen(a=None):
    """Aufträge aus der Warteschlange (GitHub-Branch abruf-auftrag), die noch nicht erledigt und nicht zu alt sind."""
    a = a if a is not None else lade_a()
    try:
        liste = fetch(RAW + "abruf-auftrag/auftraege.json")
    except Exception:
        return []
    erl = a.get("auftraege", {}); now = datetime.now(timezone.utc); out = []
    for x in liste if isinstance(liste, list) else []:
        try:
            if re.fullmatch(r"n[a-z0-9]{6,20}", x["id"]) and x["id"] not in erl and now - datetime.fromisoformat(x["zeit"].replace("Z", "+00:00")) < AUFTRAG_MAX_ALTER:
                out.append(x)
        except Exception:
            continue
    return out

def auftraege():
    """Arbeitet die Warteschlange ab: je Auftrag die Seiten holen und im Branch abruf-<id>-pi ablegen."""
    from urllib.parse import urlparse
    if not _sperre():
        return   # der tägliche Abruf läuft gerade – der nächste Lauf (10 Minuten) nimmt die Aufträge
    a = lade_a()
    try:
        for x in auftraege_offen(a):
            urls = [u for u in x.get("urls", []) if isinstance(u, str) and re.match(r"https?://", u) and not NIE_ABRUFEN.search(urlparse(u).netloc.lower())][:AUFTRAG_MAX_URLS]
            t0 = time.time()
            with arbeitsordner() as td:
                td = Path(td); roh = td / "roh"; roh.mkdir(); ziel = td / "br"; ziel.mkdir()
                ok, fehler, _ = seiten_abrufen(urls, roh)
                status = {"zeit": datetime.now(timezone.utc).isoformat(), "quelle": "Raspberry Pi", "version": VERSION, "auftrag": x["id"],
                          "adressen": ok + fehler, "ok": ok, "fehler": fehler, "dauer_s": int(time.time() - t0)}
                if not ablegen(roh, ziel, status, f"abruf-{x['id']}-pi", a):
                    return
            a.setdefault("auftraege", {})[x["id"]] = status["zeit"]; speichere_a(a)
            say(f"Auftrag {x['id']}: {ok} Seiten ok, {fehler} Fehler")
        alt = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat()
        a["auftraege"] = {k: v for k, v in a.get("auftraege", {}).items() if v > alt}
    finally:
        ABRUF_LOCK.unlink(missing_ok=True); speichere_a(a)

def hintergrund(befehl):
    subprocess.Popen([sys.executable, str(SELF), befehl], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                     stdin=subprocess.DEVNULL, start_new_session=True)

def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "lauf"
    if cmd == "selbsttest":   # wird vor einem Update mit der NEUEN Version aufgerufen
        import instagrapi, smtplib  # noqa: F401 – Abhängigkeiten vorhanden?
        from Cryptodome.Cipher import AES, PKCS1_OAEP  # noqa: F401 – für den verschlüsselten Abruf
        from PIL import Image  # noqa: F401
        load_config(); print("SELBSTTEST OK", VERSION); return
    state = load_state()
    now = datetime.now(timezone.utc)
    if state.get("version") != VERSION:
        if state.get("version"):
            mail(f"ℹ️ rave.wien Pi: Programm aktualisiert ({VERSION})",
                 f"Das Programm auf dem Raspberry Pi wurde automatisch auf Version {VERSION} aktualisiert (vorher {state['version']}).\n"
                 f"Die vorige Version liegt als Sicherung in {SELF.with_name('rave_insta.bak.py')}.")
        state["version"] = VERSION; save_state(state)
    # Silvester 2026: Wurde der animierte Post noch von der Vorversion veröffentlicht, steht nur das Titelbild in der Story-Liste – Event-Seiten ergänzen
    sto = state.get("stories", {}).get("2026-12-31")
    if sto and sto.get("status") == "offen" and not sto.get("fertig") and len(sto.get("bilder") or []) == 1:
        mehr = [DL / "2026-12-31" / f"anhang-{i}.jpg" for i in range(1, 6)]
        if all(m.exists() for m in mehr):
            sto["bilder"] = [str(m) for m in mehr]
            sto["rel"] = ["ig/extra/silvester/1.jpg"] + [f"ig/extra/anim-2026-12-31/{i}.jpg" for i in range(1, 5)]
            save_state(state)
    if cmd in ("lauf", "update"):
        try:
            if self_update(state, force=(cmd == "update")):
                neu_starten()
        except Exception as e:
            log.error(f"Update-Prüfung fehlgeschlagen: {e}")
        if cmd == "update":
            print("Version", VERSION, "ist aktuell."); return
    if cmd == "passwort":
        passwort_aendern(); save_state(state); return
    if cmd == "login":
        client(interactive=True); say("Anmeldung gespeichert."); save_state(state); return
    if cmd == "abruf":
        abruf(); return
    if cmd == "auftrag":
        auftraege(); return
    if cmd == "browser":
        print("Installiere Playwright (nur im Programmordner, kein sudo nötig) …")
        r1 = subprocess.run([sys.executable, "-m", "pip", "install", "-q", "playwright"])
        r2 = subprocess.run([sys.executable, "-m", "playwright", "install", "chromium"]) if r1.returncode == 0 else r1
        print("fertig." if r2.returncode == 0 else "Hat nicht geklappt – Ausgabe oben bitte an Claude schicken.")
        print("Test: ~/rave-insta/rave igtest raver.wien"); return
    if cmd == "igtest":
        h = (sys.argv[2] if len(sys.argv) > 2 else "raver.wien").strip("@/ ")
        st, typ, html, final = _hole(f"https://www.instagram.com/{h}/")
        b = ig_bild_aus_html(html)
        print(f"einfacher Abruf: HTTP {st}, {len(html or '')} Zeichen, Profilbild {'gefunden: ' + b[:70] + '…' if b else 'NICHT gefunden'}, Ziel {final}")
        if b:
            try:
                st2, typ2, data, _ = _hole(b, binary=True); print(f"Bild laden: HTTP {st2}, {len(data)} Bytes, {typ2}")
            except Exception as e:
                print(f"Bild laden: Fehler {e}")
            return
        dom = browser_dom(f"https://www.instagram.com/{h}/")
        b2 = ig_bild_aus_html(dom)
        print(f"Chromium ohne Cookies: {BROWSER_INFO if dom is None else str(len(dom)) + ' Zeichen, Profilbild ' + ('gefunden: ' + b2[:70] + '…' if b2 else 'NICHT gefunden')}")
        if dom and not b2:
            imgs = re.findall(r'<img[^>]+>', dom)[:6]; print(f"{len(re.findall(r'<img', dom))} Bilder in der Seite, Login-Hinweis: {'ja' if re.search(r'Melde dich an|Log in|Anmelden', dom) else 'nein'}")
            for i in imgs: print("  ", re.sub(r'(src="[^"]{60})[^"]*', r'\1…', i)[:220])
        if b2:
            try:
                st2, typ2, data, _ = _hole(b2, binary=True); print(f"Bild laden: HTTP {st2}, {len(data)} Bytes, {typ2}")
            except Exception as e:
                print(f"Bild laden: Fehler {e}")
        return
    if cmd == "schluessel":
        print(schluessel_text(schluessel_anlegen())); return
    if cmd == "pause":
        PAUSE.touch(); say("Automatisches Posten pausiert."); return
    if cmd == "weiter":
        PAUSE.unlink(missing_ok=True); say("Automatisches Posten läuft wieder."); return
    if cmd == "lauf":
        try:
            abruf_starten()
        except Exception as e:
            log.error(f"Abruf-Start fehlgeschlagen: {e}")
    try:
        queue = fetch(BASE + "ig/queue.json")
        state["abruf_fehler"] = 0
        for p in queue.get("posts", []):
            if isinstance(p.get("titel"), str): TITEL[str(p.get("datum"))] = p["titel"][:80]
    except Exception as e:
        if cmd != "lauf":
            raise
        n = state.get("abruf_fehler", 0) + 1; state["abruf_fehler"] = n
        log.error(f"Warteschlange nicht abrufbar ({n}. Mal in Folge): {e}")
        if n >= 3:  # erst melden, wenn es 30 Minuten lang nicht geht – kurze Aussetzer sind normal
            problem_mail(state, "abruf " + now.strftime("%Y-%m-%d"), "⚠️ rave.wien Pi: rave.wien nicht erreichbar",
                         f"Der Pi kann seit mindestens 30 Minuten die Warteschlange von rave.wien nicht laden – solange wird nichts gepostet.\n\n"
                         f"Fehler: {e}\n\nMögliche Ursachen: Internet am Pi weg, Pi-hole blockiert rave.wien, oder rave.wien ist gerade nicht erreichbar.")
        save_state(state); return
    if cmd == "status":
        print("PAUSIERT" if PAUSE.exists() else "aktiv", "| Version:", VERSION, "| Start:", state["start"])
        for p in queue.get("posts", []):
            st = state["gepostet"].get(p["datum"]) or state["uebersprungen"].get(p["datum"]) or "offen"
            sto = state.get("stories", {}).get(p["datum"])
            if sto:
                nb = len(sto.get("bilder") or [1])
                st += f" | Story {sto['status']}" + (f" {sto.get('fertig', 0)}/{nb}" if nb > 1 else "") + (f" ab ca. {datetime.fromisoformat(sto['faellig']).astimezone().strftime('%a %H:%M')}" if sto["status"] == "offen" else "")
            t = wann(p).astimezone().strftime("%a %d.%m. %H:%M")
            print(f"  {p['datum']}  geplant {p['posten_ab'][:16].replace('T', ' ')}  → wirklich ca. {t}  {len(p['bilder'])} Bild(er)  → {st}")
        save_state(state); return
    if cmd == "test":
        nxt = [p for p in queue.get("posts", []) if p["datum"] not in state["gepostet"]]
        if not nxt: print("Nichts in der Warteschlange."); return
        p = nxt[0]; paths = download(p)
        print(f"Nächster Post: {p['datum']} ab {p['posten_ab']}\nBilder: {', '.join(map(str, paths))}\n\n{p['text']}")
        return
    if cmd == "jetzt":
        d = sys.argv[2]
        p = next((x for x in queue.get("posts", []) if x["datum"] == d), None)
        if not p: sys.exit(f"Kein Post für {d} in der Warteschlange.")
        url = publish(p, state=state); state["gepostet"][d] = url; merke(state, now); save_state(state); say(f"{d}: gepostet → {url}")
        gepostet_mail(p, url); return
    if cmd == "mailtest":
        cfg = load_config()
        if not cfg.get("MAIL_TO") or not cfg.get("SMTP_TOKEN"):
            sys.exit(f"Keine Infomails eingerichtet (MAIL_TO und SMTP_TOKEN in {CONFIG}).")
        ok = mail("✅ rave.wien Pi: Testmail", "Die Infomails vom Raspberry Pi funktionieren.\n\nDu bekommst ab jetzt eine Mail, wenn ein Post auf Instagram veröffentlicht wurde – und wenn etwas schiefgeht.")
        print("Testmail verschickt an " + cfg["MAIL_TO"] if ok else f"Testmail fehlgeschlagen – Details in {HOME / 'log.txt'}"); return
    if cmd == "reddit":
        reddit_pruefen(state, now, von_hand=True); save_state(state); return
    if cmd == "reddit-test":
        reddit_testmail(state); save_state(state); return
    # normaler Lauf
    try:
        if reddit_an() and not state.get("reddit_test"):
            reddit_testmail(state); save_state(state)
        reddit_pruefen(state, now); save_state(state)
    except Exception as e:
        log.error(f"Reddit-Prüfung fehlgeschlagen: {e}")
    if PAUSE.exists():
        return
    todo = due_posts(queue, state, now); stories_planen(queue, state, now); stories_nachholen(state, now); save_state(state)
    stories = stories_faellig(state, now)
    if not todo and not stories:
        return
    time.sleep(random.randint(5, 120))  # nicht immer auf die Sekunde genau
    try:
        cl = client()
    except Exception as e:
        log.exception("Anmeldung fehlgeschlagen"); say(f"Anmeldung bei Instagram fehlgeschlagen: {e}")
        problem_mail(state, "login " + now.strftime("%Y-%m-%d"), "⚠️ rave.wien: Anmeldung bei Instagram fehlgeschlagen",
                     f"Der Pi konnte sich nicht bei Instagram anmelden, deshalb wird gerade nichts gepostet.\n\nFehler: {e}\n\n"
                     "Bitte am Pi ausführen:  ~/rave-insta/rave login\n(Instagram verlangt dann evtl. einen Sicherheitscode.)")
        save_state(state); return
    for d, sto in stories:
        story_posten(cl, d, sto, state); save_state(state)
    for p in todo:
        if zu_viele(state, datetime.now(timezone.utc)):
            say(f"{p['datum']}: nicht gepostet – schon {MAX_POSTS_24H} Posts in 24 Stunden (Sicherheitsnetz). Von Hand: rave jetzt {p['datum']}")
            problem_mail(state, f"limit {p['datum']}", f"⚠️ rave.wien: Post für {tag(p['datum'])} zurückgehalten",
                         f"Es sind schon {MAX_POSTS_24H} Posts in 24 Stunden hinausgegangen (Sicherheitsnetz), deshalb wurde der Post für {tag(p['datum'])} nicht automatisch veröffentlicht.\n\n"
                         f"Von Hand posten: ~/rave-insta/rave jetzt {p['datum']}")
            save_state(state); break
        try:
            url = publish(p, cl, state)
            state["gepostet"][p["datum"]] = url; merke(state, datetime.now(timezone.utc)); save_state(state)
            say(f"{p['datum']}: gepostet → {url}")
            gepostet_mail(p, url)
            time.sleep(random.randint(60, 180))
        except Exception as e:
            log.exception("Fehler beim Posten"); say(f"{p['datum']}: FEHLER {e}")
            problem_mail(state, f"fehler {p['datum']}", f"⚠️ rave.wien: Post für {tag(p['datum'])} fehlgeschlagen",
                         f"Beim Posten für {tag(p['datum'])} ist ein Fehler aufgetreten:\n\n{e}\n\n"
                         "Der Pi versucht es bei den nächsten Läufen (alle 10 Minuten) weiter, solange der Post nicht mehr als 6 Stunden überfällig ist.\n"
                         f"Protokoll: {HOME / 'log.txt'}")
            save_state(state); break

if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as e:
        log.exception("Unerwarteter Fehler")
        if len(sys.argv) <= 1:   # nur beim automatischen Lauf mailen – bei Befehlen von Hand siehst du den Fehler direkt
            try:
                st = load_state()
                problem_mail(st, f"absturz {datetime.now(timezone.utc):%Y-%m-%d} {type(e).__name__}",
                             "⚠️ rave.wien Pi: Programm abgestürzt",
                             f"Beim automatischen Lauf ist ein unerwarteter Fehler aufgetreten:\n\n{type(e).__name__}: {e}\n\n"
                             f"Details im Protokoll: {HOME / 'log.txt'}\n(Diese Mail kommt höchstens einmal pro Tag und Fehlerart.)")
                save_state(st)
            except Exception:
                log.exception("Konnte Absturz nicht melden")
        sys.exit(1)
