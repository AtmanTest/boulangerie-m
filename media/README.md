# Médias du site — règles

```
media/
├── photos/            photos web du repo (picker de l'admin + galerie vitrine)
│   ├── *.jpg          JPEG optimisés (max 1600 px, qualité 72) — slugs en minuscules, tirets
│   └── manifest.js    liste window.MEDIA_PHOTOS = [{file, alt, w, h}] — générée, pas éditable à la main
└── videos/            clips vidéo web compressés (H.264/MP4) — voir note ci-dessous
```

## Ajouter une photo
1. Déposer le fichier dans `media/photos/` (nom en slug : `ma-nouvelle-photo.jpg`) ;
2. Régénérer le manifeste :
   ```bash
   python3 - <<'EOF'
   import os, json, subprocess
   OUT = "media/photos"
   man = []
   for f in sorted(os.listdir(OUT)):
       if not f.endswith(".jpg"): continue
       dim = subprocess.run(["sips", "-g", "pixelWidth", "-g", "pixelHeight", os.path.join(OUT, f)],
                            capture_output=True, text=True).stdout
       w = h = 0
       for line in dim.splitlines():
           if "pixelWidth" in line: w = int(line.split(":")[-1])
           if "pixelHeight" in line: h = int(line.split(":")[-1])
       alt = f[:-4].replace("-", " ").capitalize()
       man.append({"file": f, "alt": alt, "w": w, "h": h})
   open(os.path.join(OUT, "manifest.js"), "w").write(
       "/* Généré — ne pas éditer à la main. */\nwindow.MEDIA_PHOTOS = " +
       json.dumps(man, ensure_ascii=False, indent=2) + ";\n")
   EOF
   ```
3. L'admin → « 🖼 Galerie » propose automatiquement la nouvelle photo.

## Vidéos — limite GitHub
GitHub refuse tout fichier > 100 Mo dans git. L'original `IMG_6460.MOV` (337 Mo) **ne peut donc pas
vivre dans le repo** : produire un clip web compressé et le déposer ici :
```bash
ffmpeg -i IMG_6460.MOV -vf scale=-2:720 -c:v libx264 -crf 30 -preset veryfast \
       -c:a aac -b:a 96k -movflags +faststart media/videos/accueil-6460.mp4
```
Vérifier la taille (< 95 Mo) avant commit. Sans ffmpeg : `brew install ffmpeg`.
