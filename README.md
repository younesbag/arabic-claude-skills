# مهارات Claude بالعربي: مجانية ومفتوحة

مهارات وقوالب وأوامر عربية جاهزة لـClaude، من [مُشَيِّد](https://moshid.com). كل ما في هذا المستودع مجاني، ويمكنك نسخه واستعماله وتعديله مع ذكر المصدر (رخصة CC BY 4.0).

**تبحث عن المزيد؟** فهرس [مهارات Claude جاهزة للتحميل](https://moshid.com/skills) على مُشَيِّد: معاينة كل مهارة مجانية، وتحميل الملفات الكاملة مع العضوية.

## ما هي مهارة Claude؟

مهارة Claude مجلد فيه ملف `SKILL.md` وملفات مساعدة. يقرأ Claude وصفها، فإذا طلبتَ شيئاً يناسبها حمّل تعليماتها واتبعها خطوة خطوة.
بدل أن تشرح لـClaude طريقتك في كل محادثة، تكتبها مرة واحدة في مهارة، فيعمل بها كل مرة.
وتعمل المهارات في claude.ai وفي Claude Code.

## طريقة التركيب

**في claude.ai:** فعّل «Code execution and file creation» من Settings ← Capabilities، ثم افتح Customize ← Skills واضغط «+» ← Create skill ← Upload a skill، واختر الملف.

**في Claude Code:** فك ضغط ملف المهارة، وانقل المجلد الناتج إلى `C:\Users\<اسمك>\.claude\skills\` على ويندوز، أو `~/.claude/skills/` على Mac/Linux. ثم افتح Claude Code من جديد ليكتشف المهارة.

بعض المهارات تعمل في Claude Code وحده (مبيَّن في ملف كل مجلد)، لأنها تشغّل سكربتات وتقرأ ملفات مشروعك.

## المجاني في هذا المستودع

| الاسم | ما يفعله | المجلد |
|---|---|---|
| CLAUDE.md جاهز لمشروعك | قالب وأمر يجعلان Claude Code يعرف مشروعك وقواعدك في كل جلسة | [`claude-md-starter/`](claude-md-starter/) |
| عرض خدمة AI | قالب عرض بصفحة واحدة وأمر مقابلة ورسالة لأول عميل | [`ai-service-first-offer/`](ai-service-first-offer/) |
| فحص السيرة الذاتية | أمر يفحص سيرتك مقابل إعلان وظيفة واحد وقائمة فحص قبل الإرسال | [`cv-ats-check/`](cv-ats-check/) |
| حزمة وكيل SEO | ملفات تبني وكيلاً أسبوعياً يقرأ أرقام موقعك ويقترح تغييراً واحداً بأدلة | [`seo-agent-kit/`](seo-agent-kit/) |
| استوديو صفحات الهبوط | مهارة Claude Code تبني صفحة هبوط بفكرة بصرية مشتقة من مشروعك | [`landing-page-studio/`](landing-page-studio/) |
| فيلم الموشن جرافيك | مهارة Claude Code تنتج فيلم موشن جرافيك ترويجياً بالكود | [`motion-graphics-film/`](motion-graphics-film/) |

مهارة «الهوكات» (افتتاحيات عربية لمنصة X) تُفتح بحساب مجاني على مُشَيِّد، فلا نضمّن ملفها هنا: [moshid.com/skills/hook-trigger-skill](https://moshid.com/skills/hook-trigger-skill).

## مهارات أخرى على مُشَيِّد

هذه مهارات كاملة داخل مُشَيِّد. نذكر هنا وصفها العام فقط، ولا يتضمن المستودع محتواها.

| المهارة | ما تفعله | الصفحة |
|---|---|---|
| توليد مقالات SEO | تجعل هذه المهارة Claude يكتب مقالاً عربياً كاملاً جاهزاً للنشر، مبنياً ليتصدّر في بحث Google ويُقتبس داخل أدوات الذكاء الاصطناعي مثل ChatGPT وPerplexity. | [moshid.com/skills/seo-article-generator-skill](https://moshid.com/skills/seo-article-generator-skill) |
| وكيل صفحات المبيعات الخليجية | إطار يحوّل Claude إلى كاتب صفحات مبيعات يفهم المشتري الخليجي. | [moshid.com/skills/sales-page-generator-skill](https://moshid.com/skills/sales-page-generator-skill) |
| اكشف كل ما يمنع المشتري من الشراء | قبل أن تكتب صفحة بيعك، ترسم هذه المهارة كل ما قد يمنع المشتري من الشراء. | [moshid.com/skills/objection-excavator-skill](https://moshid.com/skills/objection-excavator-skill) |
| أنسنة النصوص | مهارة تنقّي النص من بصمات الكتابة الآلية في عدة جولات فحص: كلمات مكشوفة، إيقاع رتيب، شرطات طويلة، وصياغة متكلّفة. | [moshid.com/skills/humanizer-skill](https://moshid.com/skills/humanizer-skill) |
| وكيل بصمة الأسلوب | تحلّل هذه المهارة عيّنات من كتابتك بالعدّ لا بالتخمين، وتخرج ملف بصمة صوت واحداً يضم عباراتك المتكررة وسجل لغتك وقواعد افعل ولا تفعل واقتباسات من نصك. | [moshid.com/skills/voice-extractor-skill](https://moshid.com/skills/voice-extractor-skill) |
| هندسة العروض | تضيف هذه المهارة إلى Claude منهجية Alex Hormozi في بناء العروض. | [moshid.com/skills/offer-engineering-skill](https://moshid.com/skills/offer-engineering-skill) |
| وكيل الهوية البصرية | تبني هذه المهارة هوية علامتك عبر مقابلة قصيرة عن مشروعك وجمهورك وشخصيتك. | [moshid.com/skills/brand-kit-generator-skill](https://moshid.com/skills/brand-kit-generator-skill) |
| واجهات عربية RTL بجودة مقيسة | طبقة جودة للواجهات العربية تجعل Claude يبني ويدقّق الصفحات بقواعد مقيسة لا بالانطباع. | [moshid.com/skills/arabic-rtl-ui-skill](https://moshid.com/skills/arabic-rtl-ui-skill) |
| استوديو مقالات X | تحوّل هذه المهارة سطراً واحداً، فكرة وأصلاً كدليل أو منتج أو مستودع، إلى مقال طويل على X بصيغة كورس كامل وبصوتك أنت. | [moshid.com/skills/x-article-studio-skill](https://moshid.com/skills/x-article-studio-skill) |
| وكيل المقالات الطويلة | تكتب هذه المهارة مقالاً طويلاً لمنصة X يشبه صاحب الحساب لا نموذجاً آلياً. | [moshid.com/skills/article-writer-skill](https://moshid.com/skills/article-writer-skill) |
| كتابة نص فيديو البيع (VSL) | تكتب هذه المهارة سكربت فيديو بيع قصيراً لمنتج رقمي أو مجتمع أو عرض منخفض السعر، في أقل من ثلاث دقائق. | [moshid.com/skills/vsl-scriptwriter-skill](https://moshid.com/skills/vsl-scriptwriter-skill) |
| استخراج قصص النجاح | تحوّل هذه المهارة نص مقابلة عميل مفرَّغاً إلى دراسة حالة عربية من تسعة أقسام، بينها ثلاثة اقتباسات جاهزة ومنشور لمنصة X ونسخة طويلة. | [moshid.com/skills/case-study-excavator-skill](https://moshid.com/skills/case-study-excavator-skill) |
| تحليل الفوز والخسارة | تقرأ هذه المهارة دفعة من صفقاتك الرابحة والخاسرة معاً، وتكشف الأنماط التي لا تظهر في صفقة واحدة. | [moshid.com/skills/win-loss-pattern-extractor-skill](https://moshid.com/skills/win-loss-pattern-extractor-skill) |
| المعنى الضمني | تعيد هذه المهارة كتابة الحوار أو الرسالة أو نص البيع المسطّح بحيث يقول ظاهره شيئاً ويلمّح باطنه إلى آخر، كرفض مغلّف أو تنازل مبطّن أو حزن مكتوم. | [moshid.com/skills/subtext-engine-skill](https://moshid.com/skills/subtext-engine-skill) |
| لماذا يشتري عميلك فعلاً | تفكّك هذه المهارة مقابلة عميل واحدة إلى القوى الأربع التي حرّكت قراره. | [moshid.com/skills/jtbd-analyzer-skill](https://moshid.com/skills/jtbd-analyzer-skill) |
| افهم الكود الموروث قبل أن تلمسه | تجعل هذه المهارة Claude يقرأ وحدة كود قديمة غير موثّقة ويخرج بتقرير أثري من سبعة أبعاد. | [moshid.com/skills/legacy-code-archaeologist-skill](https://moshid.com/skills/legacy-code-archaeologist-skill) |
| تصميم الربط بين نظامين | تصمّم هذه المهارة عقد الربط بين نظامين قبل كتابة أي كود. | [moshid.com/skills/integration-contract-designer-skill](https://moshid.com/skills/integration-contract-designer-skill) |
| حارس بنية الكود | تحوّل هذه المهارة Claude إلى مراجع بنيوي يفحص تعديلات الكود مقابل مواصفة معماريتك المكتوبة. | [moshid.com/skills/architectural-drift-auditor-skill](https://moshid.com/skills/architectural-drift-auditor-skill) |
| Claude Code يعمل ٢٤/٧ على خادمك باشتراكك | تقود هذه المهارة وكيلك خطوة بخطوة لتشغيل مهمة Claude Code يومية على خادم VPS خاص بك، بمصادقة خطة Claude المدفوعة لا بمفتاح API. | [moshid.com/skills/claude-code-vps-247-skill](https://moshid.com/skills/claude-code-vps-247-skill) |
| وكيل Google Workspace | تجعل هذه المهارة Claude يدير Google Workspace بطلبات عادية بالعربية أو الإنجليزية. | [moshid.com/skills/gws-commander-skill](https://moshid.com/skills/gws-commander-skill) |
| الاختبار البارد | تجعل هذه المهارة Claude يختبر مهارتك أو دليلك أو برومبتك كما سيستعمله شخص لم يره من قبل. | [moshid.com/skills/agent-cold-test-skill](https://moshid.com/skills/agent-cold-test-skill) |
| موثوقية سرب الوكلاء | حين توزّع عملاً على عشرات الوكلاء الفرعيين قد يموت بعضهم عند حدّ الاستخدام ويقول التقرير «لا أخطاء». | [moshid.com/skills/agent-swarm-reliability-skill](https://moshid.com/skills/agent-swarm-reliability-skill) |
| لجنة المشترين المعزولة | تجعل هذه المهارة Claude يبني لجنة من ٢٤ إلى ٣٢ مشترياً اصطناعياً من جمهورك، يقرأ كل منهم كل نسخة من نصك في جلسة معزولة. | [moshid.com/skills/buyer-panel-skill](https://moshid.com/skills/buyer-panel-skill) |
| متابعة المهتمين الساخنين | تجعل هذه المهارة Claude يلتقط من وصل صفحة الدفع أو ترك السلة ولم يشترِ، ويتأكد أنه لم يشترِ ولم يردّ ولم يُلمس مؤخراً، ثم يكتب له رسالة قصيرة بصوتك ويحفظها مسودة تراجعها وترسلها أنت. | [moshid.com/skills/hot-leads-followup-skill](https://moshid.com/skills/hot-leads-followup-skill) |
| مدقّق ملفات التعليمات | تجعل هذه المهارة Claude يجرد ملفات التعليمات في مشروعك، من CLAUDE.md وAGENTS.md إلى قواعد المسارات والمهارات والذاكرة، ويقيس الطول والتكرار والتعارض والإحالات المتقادمة، ثم يقترح تقسيماً. | [moshid.com/skills/instruction-files-auditor-skill](https://moshid.com/skills/instruction-files-auditor-skill) |
| فحص دخاني لاستدعاءات الذكاء الاصطناعي في تطبيقك | تجعل هذه المهارة Claude Code يبني خريطة لاستدعاءات نماذج اللغة في كود مشروعك، ثم يشغّل كل استدعاء متأثر تشغيلاً حقيقياً بمُدخل طبيعي وآخر عدائي. | [moshid.com/skills/llm-smoke-test-skill](https://moshid.com/skills/llm-smoke-test-skill) |
| المحقق الجنائي لأعطال الإنتاج | تجعل هذه المهارة Claude يتعامل مع عطل الإنتاج كمحقق: يقرأ سجلات الإنتاج قبل التخمين، ويفحص النشرة الحية ومتغيرات البيئة في المشروع الصحيح، ويقارن المعاينة بالإنتاج. | [moshid.com/skills/prod-debug-skill](https://moshid.com/skills/prod-debug-skill) |
| تحرير مساحة القرص بأمان | تجعل هذه المهارة Claude يمسح قرصك قراءةً فقط ويعرض قائمة مرقّمة بما يمكن تحريره ولماذا هو آمن. | [moshid.com/skills/safe-disk-cleanup-skill](https://moshid.com/skills/safe-disk-cleanup-skill) |
| فيديو شرح بلقطات شاشة حقيقية | تجعل هذه المهارة Claude يصنع معك فيلم شرح عربياً خطوة بخطوة من لقطة شاشة حقيقية متصلة، بتعليق صوتي وترجمة تطابقه حرفياً، وطمس بكسلي لكل بيانات خاصة، وبوابات قياس قبل التسليم. | [moshid.com/skills/tutorial-screen-video-skill](https://moshid.com/skills/tutorial-screen-video-skill) |
| التعليق الصوتي بصوتك | تجعل هذه المهارة Claude يولّد تعليقاً صوتياً عربياً أو خليجياً بصوتك أنت بعد أن تسجّل مقطعين قصيرين. | [moshid.com/skills/voice-clone-tts-skill](https://moshid.com/skills/voice-clone-tts-skill) |

## أدوات وبيانات مجانية من مُشَيِّد

| الأداة | ما تفعله | الرابط |
|---|---|---|
| أسعار أدوات الذكاء الاصطناعي | جدول أسعار ChatGPT وClaude وGemini وCopilot وPerplexity وMidjourney بالدولار والريال والدرهم والجنيه والدينار، مع الضريبة ومصدر كل سعر | [moshid.com/ai-tools-prices](https://moshid.com/ai-tools-prices) |
| حاسبة تكلفة اشتراكات الذكاء الاصطناعي | تختار أدواتك وعملتك فتعرف ما تدفعه شهرياً وسنوياً، ويمكن تضمينها في موقعك | [moshid.com/ai-cost-calculator](https://moshid.com/ai-cost-calculator) |

## المزيد

لمهارات وأدلة عملية ثانية بالعربي: **[تحميل مهارات Claude بالعربي على moshid.com/skills](https://moshid.com/skills)**

---

## English summary

**Free Arabic Claude skills and kits from [Moshid (مُشَيِّد)](https://moshid.com).** A Claude skill is a folder with a `SKILL.md` that Claude loads when your request matches it, so you describe your workflow once instead of in every chat. This repo contains free items only: a CLAUDE.md starter, an AI-service offer kit, a CV check prompt, an SEO agent kit, and two Claude Code skills (landing page studio, motion-graphics film). Install in claude.ai via Customize > Skills > Upload a skill, or in Claude Code by placing the unzipped folder in `~/.claude/skills/`. The second table lists other Moshid skills with their public one-line description and a link; their contents are not included. Licensed CC BY 4.0: attribution to "مُشَيِّد — moshid.com" (https://moshid.com) is required. More skills: https://moshid.com/skills
