<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/readme-header-dark.svg">
    <img src="docs/assets/readme-header-light.svg" alt="System Design Coach. आप सिस्टम बनाइए, Claude उस पर लाल पेन चलाएगा।" width="640">
  </picture>
</p>

<p align="center">
  <a href="SKILL.md"><img alt="Claude Code skill" src="https://img.shields.io/badge/claude_code-skill-FFC94D?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="scripts/server.py"><img alt="Python 3.8+" src="https://img.shields.io/badge/python-3.8+-3A78FF?style=for-the-badge&logo=python&logoColor=white&labelColor=0B0B0C"></a>
  <a href="#development"><img alt="No dependencies" src="https://img.shields.io/badge/dependencies-none-3DDC97?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="assets/board/"><img alt="No build step" src="https://img.shields.io/badge/build_step-none-FF5A5F?style=for-the-badge&labelColor=0B0B0C"></a>
  <a href="LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-8FA6C1?style=for-the-badge&labelColor=0B0B0C"></a>
</p>

<p align="center"><a href="README.md">English</a> · <a href="README.zh-CN.md">简体中文</a> · <a href="README.ja.md">日本語</a> · <a href="README.ko.md">한국어</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <b>हिन्दी</b></p>

# System Design Coach

**लाइव व्हाइटबोर्ड वाला एक सिस्टम डिज़ाइन कोच, जो Claude Code skill के रूप में बना है।**

आप ब्राउज़र के कैनवास पर एक आर्किटेक्चर बनाते हैं। Claude उसे structured JSON के रूप में पढ़ता है, एक rubric (मूल्यांकन मानदंड) के हिसाब से रिव्यू करता है, और अपना फ़ीडबैक सीधे बोर्ड पर लिखता है: कंपोनेंट पर लगे कमेंट, समस्याओं के चारों ओर लाल पेन के घेरे, 1–4 का स्कोरकार्ड, और सुझाए गए बदलाव जिन्हें आप पहले देख सकते हैं (हरा मतलब जोड़ा गया, लाल मतलब हटाया गया) और एक क्लिक में लागू कर सकते हैं, undo के साथ।

**पहले बनाइए, फिर पूछिए।** कोच वही रिव्यू करता है जो बोर्ड पर बना है, न कि जो आप बनाना चाहते थे। इसलिए इसका सबसे ज़्यादा फ़ायदा तब होता है जब आप एक डिज़ाइन तय करके उस पर लाल पेन चलने देते हैं: आप जितना ज़्यादा लिखेंगे (अनुमान, API, डेटा मॉडल), रिव्यू उतना ही सटीक होगा।

[जल्दी शुरू करें](#quick-start) · [विचार](#the-idea) · [बोर्ड](#the-board) · [यह कैसे काम करता है](#how-it-works) ·
[प्रश्न बैंक](#problem-bank) · [सुरक्षा](#security) · [रोडमैप](#roadmap) · [बदलावों की सूची](CHANGELOG.md)

> शुरुआती संस्करण। **बोर्ड आपके कंप्यूटर पर ही** `127.0.0.1` पर चलता है और हर सेशन को सादे JSON के रूप में
> `~/.system-design-coach/` में सेव करता है। बोर्ड, प्रश्न बैंक और रिव्यू का फ़ॉर्मैट अभी बदलते रहेंगे।

<p align="center">
  <img src="docs/assets/board-review.png" width="900" alt="ब्लूप्रिंट थीम वाले बोर्ड पर एक URL shortener के डिज़ाइन का रिव्यू चल रहा है। links डेटाबेस पर लाल घेरा और समस्या का बैज है, सुझाया गया Redis cache हरी डैश वाली रेखा में दिख रहा है, डेटाबेस से हटाया जा रहा सीधा कनेक्शन लाल रंग में है, और दाईं ओर कोच पैनल में रिव्यू, अगला कदम और पाँच पंक्तियों का स्कोरकार्ड है।">
  <br>
  <sub>रिव्यू चल रहा है: एक लाल पेन वाली गलती, एक सवाल, दो सही फ़ैसले, एक स्कोरकार्ड, और प्रीव्यू में दिख रहा cache का सुझाव।</sub>
</p>

<a id="news"></a>
## समाचार

- **[2026.12]** पहली सार्वजनिक रिलीज़: learn और interview मोड, लाल पेन वाले निशान, एक क्लिक में लागू होने वाले सुझाव, और क्लाउड व्यू।

<a id="install"></a>
## इंस्टॉल करें

यह वहाँ चलता है जहाँ Claude Code चलता है (**macOS, Linux और Windows**)। आपको [Claude Code](https://claude.com/claude-code),
Python 3.8 या उससे नया, और एक ब्राउज़र चाहिए। यह skill सिर्फ़ Python की standard library इस्तेमाल करता है: न npm, न कोई build step।

इसे Claude Code के skills फ़ोल्डर में clone करें:

```bash
git clone https://github.com/kb019/system-design-coach.git ~/.claude/skills/system-design-coach
```

बाद में अपडेट करने के लिए:

```bash
git -C ~/.claude/skills/system-design-coach pull
```

<a id="uninstall"></a>
### अनइंस्टॉल करें

Claude से कहें **"system design coach को अनइंस्टॉल करो"**। वह पहले पूछेगा कि आपके सेव किए गए सेशन और प्रोग्रेस रखने हैं या
मिटाने हैं, फिर चल रहे बोर्ड को बंद करके skill हटा देगा। आप इसे खुद भी चला सकते हैं:

```bash
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py                    # आपसे पूछेगा
python3 ~/.claude/skills/system-design-coach/scripts/uninstall.py --delete-sessions  # या --keep-sessions
```

सेशन skill फ़ोल्डर के बाहर `~/.system-design-coach/` में रहते हैं, इसलिए skill फ़ोल्डर हाथ से मिटाने पर भी वे बचे रहते हैं।
अगर आपने skill को clone करने की जगह link किया है, तो अनइंस्टॉल सिर्फ़ link हटाता है।

<a id="quick-start"></a>
## जल्दी शुरू करें

<a id="start-a-session"></a>
### सेशन शुरू करें

कहीं भी Claude Code खोलें और कहें:

```text
> मेरा एक सिस्टम डिज़ाइन mock interview लो
> मैं URL shortener डिज़ाइन करने की प्रैक्टिस करना चाहता हूँ, mid level पर
> मैं हमारी notification service का जो आर्किटेक्चर बनाने वाला हूँ, उसका रिव्यू करो
```

Claude आपके साथ एक प्रश्न, एक level (junior से staff तक) और एक मोड तय करता है, `http://127.0.0.1:8765` पर बोर्ड खोलता है,
और इंतज़ार करता है। अगर आपने पहले प्रैक्टिस की है, तो वह आपकी प्रोग्रेस पढ़कर आपकी कमज़ोरियों पर ध्यान देता है।

<a id="draw-and-submit"></a>
### बनाएँ और भेजें

नीचे के डॉक से कंपोनेंट ऊपर खींचें (या बोर्ड पर डबल-क्लिक करें), जोड़ने के लिए कंपोनेंट के दाएँ किनारे के पीले बिंदु से खींचें,
और नाम बदलने के लिए डबल-क्लिक करें। ज़रूरतें, अनुमान, API और डेटा मॉडल **Notes** टैब में लिखें। फिर तीन में से एक बटन दबाएँ:

| बटन | आपको क्या मिलता है |
|---|---|
| **Hint** (संकेत) | hint ladder से एक छोटा इशारा। न स्कोर, न जवाब। |
| **Request review** (रिव्यू माँगें) | आप जिस चरण पर हैं, उसके लिए कमेंट, लाल पेन के निशान, स्कोर और सुझाए गए बदलाव। |
| **Finish** (समाप्त) | अंतिम स्कोरकार्ड, आपकी खूबियाँ, पढ़ने के लिए तीन सबसे ज़रूरी बातें, और एक reference डायग्राम। |

आप बटनों के पास वाले मैसेज बॉक्स में सवाल लिख सकते हैं, या हमेशा की तरह टर्मिनल में Claude से बात कर सकते हैं।

<a id="the-idea"></a>
## विचार

ज़्यादातर सिस्टम डिज़ाइन प्रैक्टिस या तो पढ़ने वाला लेख होती है या वीडियो कॉल पर mock interview, जहाँ फ़ीडबैक बाद में एक पैराग्राफ़
के रूप में आता है। किसी senior इंजीनियर के साथ व्हाइटबोर्ड पर रिव्यू ज़्यादा असरदार होता है: वे गलत बॉक्स की ओर इशारा करते हैं,
पूछते हैं कि वह वहाँ क्यों है, और आपके डिज़ाइन के बगल में सुधार बना देते हैं। **यह skill वही रिव्यू करता है।** Claude आपके
डायग्राम को तस्वीर की तरह नहीं, डेटा की तरह पढ़ता है, इसलिए हर कमेंट किसी असली कंपोनेंट या कनेक्शन से जुड़ा होता है, और हर
सुधार आपके डायग्राम में एक बदलाव होता है जिसे आप देख सकते हैं, लागू कर सकते हैं या छोड़ सकते हैं।

| | आम प्रैक्टिस | System Design Coach |
|---|---|---|
| फ़ीडबैक कहाँ मिलता है | आख़िर में एक पैराग्राफ़ | उसी कंपोनेंट पर, समस्याओं पर लाल घेरे के साथ |
| सुधार | "आपको एक queue जोड़नी चाहिए" | प्रीव्यू किया जा सकने वाला बदलाव (हरा जोड़ा, लाल हटाया), एक क्लिक में लागू, undo के साथ |
| स्कोरिंग | अंदाज़े से | आठ मानदंडों पर 1–4, हर स्कोर का मतलब साफ़ लिखा हुआ |
| सिखाने का तरीका | एक ही तरीका | **learn** बताने से पहले सवाल पूछता है और hint देता है; **interview** इंटरव्यूअर की तरह गहराई से पूछता है और सुझाव आख़िर तक रोककर रखता है |
| समय के साथ | हर बार शून्य से शुरुआत | हर सेशन की `progress.md` स्कोर और कमज़ोरियाँ दर्ज करती है, और आगे के सेशन उन पर ध्यान देते हैं |

<a id="the-board"></a>
## बोर्ड

बोर्ड को किसी आम डायग्राम एडिटर की जगह एक तकनीकी ड्रॉइंग जैसा दिखने के लिए डिज़ाइन किया गया है: ड्राफ़्टिंग वाले नीले रंग की
**blueprint** थीम, जिसकी ग्रिड खिसकाई और ज़ूम की जा सकती है, लाइन आइकन वाली सफ़ेद टाइलें, और घुमावदार कनेक्शन। asynchronous
कनेक्शन चलती डैश लाइनों की तरह दिखते हैं। पीला रंग चुनाव दिखाता है, लाल रंग गलतियों के निशान।

<p align="center">
  <img src="docs/assets/board-paper.png" width="900" alt="वही डिज़ाइन हल्की paper थीम में, Brief टैब खुला है जिसमें प्रश्न, सिस्टम को क्या करना है, कितनी अच्छी तरह करना है, scale, दायरे से बाहर की बातें और interview के चरणों की checklist दिख रही है।">
  <br>
  <sub>paper थीम, प्रश्न के विवरण और interview के चरणों की checklist के साथ।</sub>
</p>

- **टाइटल ब्लॉक।** प्रोजेक्ट, revision, तारीख़, टाइमर, reviewer और स्थिति (Draft, In review, Redlined, Approved), जैसे किसी
  इंजीनियरिंग ड्रॉइंग पर होता है।
- **कंपोनेंट डॉक।** 18 प्रकार: client, mobile, DNS, CDN, load balancer, API gateway, service, worker, cron, cache, SQL,
  NoSQL, blob storage, search, queue, stream, external service और note।
- **कोच पैनल।** **Brief** (प्रश्न, interview चरणों की checklist के साथ), **Notes**, **Selected** (चुनी हुई चीज़), **Coach**
  (फ़ीडबैक), और जब आप माँगें तब **Cloud**।
- **सुलभता (Accessibility)।** हर जगह keyboard focus, 44 px के touch target, और `prefers-reduced-motion` चालू होने पर कोई animation नहीं।

<a id="cloud-view"></a>
### क्लाउड व्यू

<p align="center">
  <img src="docs/assets/board-cloud.png" width="900" alt="AWS पर बदला गया डिज़ाइन: हर कंपोनेंट पर उसकी AWS service का नाम है, जैसे Application Load Balancer, ECS Fargate, Aurora PostgreSQL, SQS और Lambda, और असली नाम उसके नीचे है। Cloud टैब AWS, Google Cloud और Azure के मासिक अनुमानों की तुलना करता है, हर service की लागत दिखाता है, और Aurora पर लाल पेन का निशान है।">
  <br>
  <sub>वही डिज़ाइन AWS पर, Google Cloud और Azure से तुलना के साथ।</sub>
</p>

पूछिए कि यह डिज़ाइन AWS, Google Cloud या Azure पर कैसे चलेगा, और बोर्ड के ऊपर एक स्विच आ जाएगा। हर कंपोनेंट पर उस क्लाउड की
managed service का नाम आ जाता है, साथ में अनुमानित मासिक लागत, तुलना वाली पट्टियाँ और उस क्लाउड से जुड़े लाल पेन के निशान।
Claude आपकी repo में शुरुआती infrastructure कोड (default रूप से Terraform) भी लिख सकता है। **जब तक आप न कहें, वह कभी कोई
cloud resource नहीं बनाता।**

<a id="how-it-works"></a>
## यह कैसे काम करता है

```text
 browser canvas ──autosave──▶ draft.json
       │                                       wait_for_submission.py
       └──Hint / Review / Finish──▶ submission.json ─────────────▶ Claude reads the diagram as text
                                                                         │
       canvas polls every 2 s ◀────────── review.json ◀──validate── Claude writes the review
```

`scripts/server.py` कैनवास और एक छोटा JSON API `127.0.0.1` पर देता है। हर सेशन `~/.system-design-coach/<तारीख़>-<नाम>/`
में सादी JSON फ़ाइलों का एक फ़ोल्डर है, इसलिए आप उसका कोई भी हिस्सा पढ़ सकते हैं, तुलना कर सकते हैं या रख सकते हैं।

| फ़ाइल | कौन लिखता है | क्या होता है |
|---|---|---|
| `problem.json` | Claude | प्रश्न का विवरण: ज़रूरतें, scale, समय सीमा |
| `draft.json` | कैनवास | आपका चल रहा काम, अपने-आप सेव |
| `submission.json` | कैनवास | हर Hint, Review या Finish, version के साथ, और हर version `history/` में |
| `review.json` | Claude | टिप्पणियाँ, स्कोर, सुझाए गए बदलाव और आख़िर में एक reference डायग्राम |
| `cloud.json` | Claude | वैकल्पिक: हर क्लाउड की service mapping, लागत और टिप्पणियाँ |
| `progress.md` | Claude | Finish के बाद: इस सेशन के स्कोर, कमज़ोरियाँ और आगे क्या प्रैक्टिस करना है |

Claude के रिव्यू से पहले `wait_for_submission.py` कुछ तेज़ heuristic जाँचें करता है: अकेले पड़े कंपोनेंट, client का सीधे डेटाबेस
से बात करना, ऐसे कंपोनेंट जहाँ तक कोई नहीं पहुँचता, और ऐसे डेटाबेस जिनमें replication का ज़िक्र नहीं है। Claude इन्हें नतीजे नहीं,
जाँचने लायक सुराग मानता है। रिव्यू लिखने के बाद `validate_review.py` हर id, severity, स्कोर और बदलाव की जाँच करता है, उसके बाद
ही बोर्ड उसे दिखाता है।

<a id="rubric"></a>
### Rubric (मूल्यांकन मानदंड)

हर रिव्यू आठ मानदंडों पर 1 (मौजूद नहीं) से 4 (बेहतरीन) तक स्कोर देता है: ज़रूरतें और दायरा, अनुमान, API और डेटा मॉडल,
high-level आर्किटेक्चर, scalability, reliability, डेटा और consistency, और trade-offs और बातचीत। उम्मीदें आपके level के हिसाब
से होती हैं: junior के लिए शुरू से आख़िर तक चलने वाला एक रास्ता काफ़ी है, जबकि senior से bottlenecks, failure के हालात और
consistency के फ़ैसलों पर बात करने की उम्मीद की जाती है। पूरा rubric, आम गलतियाँ और hint ladder
[references/rubric.md](references/rubric.md) में हैं।

<a id="problem-bank"></a>
## प्रश्न बैंक

| प्रश्न | Level |
|---|---|
| URL shortener | junior, mid |
| Rate limiter | mid |
| Notification system | mid |
| Typeahead / autocomplete | mid |
| Chat / messaging | mid, senior |
| News feed | mid, senior |
| Web crawler | mid, senior |
| टिकट बुकिंग / होटल रिज़र्वेशन | mid, senior |
| वीडियो प्लेटफ़ॉर्म (YouTube जैसा) | senior |
| राइड शेयरिंग (Uber जैसा) | senior |
| Distributed key-value store | senior |
| अपना खुद का सिस्टम | कोई भी |

हर प्रश्न में scale के आँकड़े और एक अच्छे जवाब में क्या होना चाहिए, यह लिखा है: [references/problems.md](references/problems.md)।

<a id="security"></a>
## सुरक्षा

बोर्ड एक लोकल टूल है। यह सिर्फ़ `127.0.0.1` पर चलता है और सिर्फ़ अपनी सेशन फ़ाइलें पढ़ता और लिखता है।

- जिन requests का `Host` header लोकल नहीं होता, उन्हें मना कर दिया जाता है, जिससे दूसरी वेबसाइटों से DNS-rebinding हमले रुकते हैं।
- सेशन का डेटा आपके कंप्यूटर पर `~/.system-design-coach/` में ही रहता है। आपका डायग्राम Claude तक उसी तरह पहुँचता है जैसे
  आपकी Claude Code बातचीत का बाकी हिस्सा।
- कोई telemetry नहीं। कैनवास अपने fonts (IBM Plex) Google Fonts से लोड करता है, और कोई दूसरी बाहरी request नहीं करता।
- क्लाउड व्यू में Claude आपकी repo में शुरुआती कोड तभी लिखता है जब आप कहें, और खुद से कभी कोई cloud resource नहीं बनाता
  या बदलता।

किसी कमज़ोरी (vulnerability) की रिपोर्ट के लिए [SECURITY.md](SECURITY.md) देखें।

<a id="development"></a>
## डेवलपमेंट

```bash
git clone https://github.com/kb019/system-design-coach.git && cd system-design-coach
python3 scripts/server.py --dir /tmp/sdc-test --open                   # एक टेस्ट फ़ोल्डर पर बोर्ड खोलें
python3 scripts/wait_for_submission.py --dir /tmp/sdc-test --current   # मौजूदा ड्राफ़्ट को टेक्स्ट में देखें
python3 scripts/validate_review.py --dir /tmp/sdc-test                 # अपने लिखे review.json की जाँच करें
python3 scripts/server.py --dir /tmp/sdc-test --stop
```

| पाथ | काम |
|---|---|
| `SKILL.md` | सेशन चलाने के लिए Claude जिन निर्देशों का पालन करता है |
| `assets/board/` | बोर्ड: `index.html`, `css/` में styles, `js/` में scripts (उसकी README देखें) |
| `scripts/server.py` | लोकल सर्वर और JSON API |
| `scripts/wait_for_submission.py` | submission का इंतज़ार करता है और उसे टेक्स्ट में दिखाता है |
| `scripts/validate_review.py` | `review.json` की जाँच करता है |
| `scripts/sdlib.py` | साझा helper functions और कंपोनेंट प्रकारों की सूची |
| `scripts/uninstall.py` | सेव किए गए सेशन रखता या मिटाता है, फिर skill हटाता है |
| `references/` | rubric, प्रश्न बैंक, और `review.json` व `cloud.json` के फ़ॉर्मैट |

बोर्ड में बदलाव टेस्ट करने के लिए Playwright (headless Chromium) से कैनवास चलाएँ, सेशन फ़ोल्डर में एक नमूना `review.json` लिखें,
दोनों थीम के स्क्रीनशॉट लें, और देखें कि पेज पर कोई error न हो। अगर आप नया कंपोनेंट प्रकार जोड़ते हैं, तो उसे
`scripts/sdlib.py` के `NODE_TYPES` और `assets/board/js/catalog.js` के `TYPES` दोनों में जोड़ें: दोनों सूचियाँ एक जैसी होनी चाहिए।

<a id="roadmap"></a>
## रोडमैप

- **Repo मोड।** Claude आपके असली codebase को एक डायग्राम में बदलेगा, हर कंपोनेंट पर `file:line` reference के साथ। आप याद से
  सिस्टम बनाएँगे, और Claude कोड से अलग हिस्सों पर लाल पेन चलाएगा।
- **असली क्लाउड कीमतें।** मोटे अनुमानों की जगह AWS Pricing MCP server या Infracost का इस्तेमाल।

<a id="contributing"></a>
## योगदान

नए प्रैक्टिस प्रश्नों समेत issues और pull requests का स्वागत है। सेटअप, बुनियादी नियम और बदलाव टेस्ट करने का तरीका
[CONTRIBUTING.md](CONTRIBUTING.md) (अंग्रेज़ी में) में है। किसी सुरक्षा समस्या की निजी रूप से रिपोर्ट करने के लिए
[SECURITY.md](SECURITY.md) देखें।

<a id="license"></a>
## लाइसेंस

MIT। [LICENSE](LICENSE) देखें।
