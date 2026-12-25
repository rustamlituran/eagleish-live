# Eagleish

Azərbaycan dilində danışanlar üçün hekayələrlə ingilis dili (A1–C1). React + Vite, serversiz PWA; irəliləyiş brauzerin yaddaşında (`localStorage`) saxlanır.

- `npm run dev`: yerli server
- `npm test`: testlər (hekayələrdəki hər sözün tərcüməsi olduğunu da yoxlayır)
- `npm run build`: `dist/` qovluğuna yığım

## Yeni hekayə əlavə etmək
1. `src/content/stories/ad.txt`: hər sətir `English | Azərbaycanca`, boş sətir yeni abzas, `---` yeni səhifə.
2. `src/content/library.ts`: `stories` siyahısına başlıq, səviyyə, suallar və yazı tapşırığı.
3. `src/ui/Cover.tsx` üz qabığı (rəng, başlıq, bir əşya; `crop` kitabın belində görünən hissə), `src/ui/Shelf.tsx` kitabın eni və hündürlüyü,
   `src/scenes/scenes.tsx` hər səhifə üçün canlı şəkil, `src/content/chats.ts` söhbət.
4. `npm test` çatışmayan sözləri göstərəcək, onları `src/content/glossary.txt` faylına yaz.
   Format: `söz (düzənsiz formalar) = məna | English example. | Tərcüməsi.`

## Yeni məqalə əlavə etmək
Eyni addımlar, amma mətn `src/content/articles/` qovluğuna, qeyd `library.ts`-dəki `articles` siyahısına yazılır (`news`: tarix, mənbə, keçid).
Məqaləyə üz qabığı və söhbət lazım deyil, yalnız `scenes.tsx`-də bir şəkil. Mətn öz sözlərimizlə olmalıdır.

## Yeni podkast əlavə etmək
1. `src/content/podcasts.txt`: başlıq sətri `# id | səviyyə | növ | Title | Başlıq | us və ya gb | qısa izah`, replikalar `M: English | Azərbaycanca` və `F: ...`, 3 sual `? sual | *düz | səhv | səhv`.
2. `voice/.venv/bin/python voice/podcast.py`: hər epizodu bir MP3 kimi `public/voice/pod/` qovluğuna yazır, sətirlərin vaxtı `src/content/podcast-times.json` faylına düşür.
3. `src/ui/Listen.tsx`-də `ART`: epizodun rəngi və şəkli.

## Xal və seriya
`src/store.ts`: hər işin xalı (`XP`), gündəlik hədəf, qalxan (`coverGap`). `src/reward.ts`: dərəcələr və nişanlar. `src/sprint.ts`: 15 dəqiqəlik məşqin sualları.

## Səhifə hədəfi və yeni sözlər

Gündəlik hədəflər (5, 10, 20, 30 səhifə) və kitabın yeni sözlərinin seçimi `src/ahead.ts` faylındadır. Kitab ilk dəfə açılanda oxucunun səviyyəsindən olan və daha çətin 12-yə qədər söz lüğətə düşür və mətndə işarələnir.

İkon `public/icon.svg` faylındadır. PNG ölçülərini `sips` ilə çevirmə: köhnə şəkli saxlayır. Nəticəni gözlə yoxla.

## Səslər
Hər söz və cümlə `public/voice/` altında dörd qovluqda: `us` (Michael), `us-f` (Heart), `gb` (George), `gb-f` (Emma) MP3-dür. Onları Kokoro modeli yazır (Apache 2.0).
Mətn dəyişəndə: `node voice/lines.mjs`, sonra `voice/.venv/bin/python voice/record.py us` və eyni əmr `us-f`, `gb`, `gb-f` ilə. Yalnız çatışmayanlar yazılır.
Model `voice/model` qovluğundadır (`kokoro-v1.0.onnx`, `voices-v1.0.bin`, github.com/thewh1teagle/kokoro-onnx). `voice/.venv`: Python 3.12, `kokoro-onnx`, `soundfile`; `ffmpeg` də lazımdır.
Səsi dəyişmək üçün `record.py`-də adı dəyiş və həmin qovluqdakı MP3-ləri sil.

Qısaldılmış mətnlər və bütün tərcümələr bu layihə üçün yazılıb; `heart.txt` və `dracula.txt` Project Gutenberg-dəki orijinallardır (ixtisarla).
