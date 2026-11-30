export interface PrivacyFallbackSection {
  id: string;
  heading: string;
  paragraphs: readonly string[];
  bullets?: readonly string[];
}

export const PRIVACY_LAST_UPDATED_ISO = "2026-11-01";

export const privacy = {
  en: {
    title: "Privacy policy",
    intro: "How CodeLava collects, protects, and handles information you share when you contact us or request a project quote.",
    sections: [
      {
        id: "information-you-share",
        heading: "Information you share",
        paragraphs: [
          "When you send an inquiry or request a quote, we collect the contact details and project information you choose to provide—such as your name, email address, phone number, organization, target timeline, and project goals.",
          "We use this information strictly to respond to your message, evaluate your requirements, prepare an engineering scope or estimate, and follow up on your request. Forms may also record the referring page and campaign parameters so we understand how you found CodeLava, along with a protected network identifier used solely to prevent automated form abuse.",
        ],
        bullets: [
          "Contact details needed to reply on your preferred channel.",
          "Project brief, selected services, and budget or timeline context.",
          "Basic submission metadata (page URL, UTM parameters, and abuse-prevention hash).",
        ],
      },
      {
        id: "supporting-files",
        heading: "Supporting files and attachments",
        paragraphs: [
          "Any files you attach to a quote request—such as product specifications, wireframes, or reference documents—are stored in private storage and accessed only by authorized CodeLava staff reviewing your inquiry.",
          "Please share only files relevant to your project scope, and remove credentials, API keys, payment data, or unrelated sensitive personal records before uploading. If your brief requires a mutual Non-Disclosure Agreement (NDA) first, let us know before sending confidential attachments.",
        ],
      },
      {
        id: "cookies-and-storage",
        heading: "Cookies, storage, and analytics",
        paragraphs: [
          "The public CodeLava website does not run third-party advertising trackers or invasive analytics by default. We aim to keep browsing fast, private, and free of cross-site profiling.",
          "Browser storage is used narrowly to improve usability:",
        ],
        bullets: [
          "Quote drafts are saved temporarily in browser session storage for your current tab (uploaded files are never cached in browser storage).",
          "Essential preferences such as your chosen language (Arabic or English) and privacy choices are remembered locally.",
        ],
      },
      {
        id: "security-and-access",
        heading: "Security and confidentiality",
        paragraphs: [
          "We apply technical and organizational safeguards designed to protect inquiry records and project files against unauthorized access, alteration, or disclosure. Access to client briefs is restricted to senior engineers, designers, and project leads directly involved in scoping or delivering your work.",
          "We never sell, rent, or trade your contact details or project materials to third parties.",
        ],
      },
      {
        id: "retention",
        heading: "Data retention",
        paragraphs: [
          "We keep inquiry information and attached files only for as long as needed to handle your request, maintain accurate business records for active or prospective engagements, or satisfy applicable legal obligations.",
          "When information is no longer required—or when you submit a verified deletion request—we remove it from active systems within a reasonable timeframe.",
        ],
      },
      {
        id: "your-rights",
        heading: "Your privacy rights",
        paragraphs: [
          "You stay in control of the information you share with CodeLava. At any time, you may contact us to:",
        ],
        bullets: [
          "Confirm what inquiry details or attachments we hold about you.",
          "Request corrections to inaccurate or outdated contact information.",
          "Request deletion of your inquiry history and uploaded project files.",
          "Request a mutual NDA before sharing sensitive architectural or business materials.",
        ],
      },
      {
        id: "privacy-requests",
        heading: "Policy updates and privacy requests",
        paragraphs: [
          "We may update this privacy policy as our services, tools, or legal obligations evolve. Whenever material changes are made, we update the revision date displayed at the top of this page.",
          "To ask a question about how your data is handled, or to exercise any access, correction, or deletion right, reach CodeLava directly through the privacy contact card below.",
        ],
      },
    ] satisfies readonly PrivacyFallbackSection[],
    request: "Contact CodeLava",
  },
  ar: {
    title: "سياسة الخصوصية",
    intro: "كيف تجمع CodeLava وتحمي وتتعامل مع المعلومات التي تشاركها عند التواصل معنا أو طلب عرض سعر لمشروعك.",
    sections: [
      {
        id: "information-you-share",
        heading: "المعلومات التي تشاركها معنا",
        paragraphs: [
          "عند إرسال استفسار أو طلب عرض سعر، نجمع بيانات التواصل ومعلومات المشروع التي تختار تقديمها، مثل الاسم والبريد الإلكتروني ورقم الهاتف واسم الشركة والجدول الزمني وأهداف المشروع.",
          "نستخدم هذه المعلومات حصريًا للردّ عليك ودراسة متطلباتك وإعداد تصوّر أو تقدير هندسي واضح ومتابعة طلبك. وقد يسجّل النموذج صفحة الإرسال والصفحة المُحيلة ووسوم الحملة لمعرفة كيف وصلت إلى CodeLava، إضافةً إلى معرّف شبكي محمي يُستخدم فقط للحدّ من إساءة استخدام النماذج.",
        ],
        bullets: [
          "بيانات التواصل الأساسية للردّ عليك عبر قناتك المفضّلة.",
          "ملخص المشروع والخدمات المختارة وسياق الميزانية والجدول الزمني.",
          "بيانات تقنية محدودة للإرسال (رابط الصفحة، ووسوم الحملة، وحماية ضد الإرسال الآلي).",
        ],
      },
      {
        id: "supporting-files",
        heading: "الملفات الداعمة والمرفقات",
        paragraphs: [
          "تُحفَظ جميع الملفات التي ترفقها بطلب عرض السعر — مثل مواصفات المنتج أو المخططات أو المستندات المرجعية — في مساحة تخزين خاصة، ولا يطّلع عليها إلا أعضاء فريق CodeLava المخوّلون بدراسة طلبك.",
          "يرجى إرفاق الملفات ذات الصلة بنطاق مشروعك فقط، وحذف كلمات المرور أو مفاتيح الواجهات البرمجية أو البيانات المالية أو أي بيانات شخصية حساسة غير مطلوبة قبل الرفع. وإذا كنت تفضّل توقيع اتفاقية سرّية (NDA) قبل مشاركة تفاصيل حساسة، أخبرنا بذلك أولًا.",
        ],
      },
      {
        id: "cookies-and-storage",
        heading: "ملفات تعريف الارتباط والتخزين والتحليلات",
        paragraphs: [
          "لا يشغّل موقع CodeLava العام أدوات تتبّع إعلاني أو تحليلات خارجية متطفّلة افتراضيًا؛ إذ نحرص على بقاء تصفّحك سريعًا وخاصًا وبعيدًا عن التتبّع عبر المواقع.",
          "يُستخدم التخزين المحلي في المتصفّح في نطاق ضيّق لتحسين تجربتك فقط:",
        ],
        bullets: [
          "حفظ مسوّدة نموذج طلب عرض السعر مؤقتًا في تخزين الجلسة لعلامة التبويب الحالية (ولا تُخزَّن الملفات المرفقة في المتصفّح إطلاقًا).",
          "تذكّر تفضيلاتك الأساسية مثل اللغة المختارة (العربية أو الإنجليزية) وخيارات الخصوصية.",
        ],
      },
      {
        id: "security-and-access",
        heading: "الأمان والسرّية",
        paragraphs: [
          "نطبّق ضوابط تقنية وتنظيمية لحماية سجلات الاستفسارات وملفات المشاريع من الوصول غير المصرّح به أو التعديل أو الإفصاح. ويقتصر الاطّلاع على ملخصات العملاء على كبار المهندسين والمصمّمين وقادة المشاريع المعنيين مباشرة بدراسة مشروعك أو تنفيذه.",
          "نحن لا نبيع ولا نؤجّر ولا نتبادل بيانات تواصلك أو مستندات مشروعك مع أي طرف ثالث.",
        ],
      },
      {
        id: "retention",
        heading: "مدة الاحتفاظ بالبيانات",
        paragraphs: [
          "نحتفظ ببيانات الاستفسارات والملفات المرفقة للمدة اللازمة فقط لمعالجة طلبك، أو حفظ سجلات الأعمال المرتبطة بالمشاريع القائمة والمحتملة، أو الوفاء بالالتزامات القانونية السارية.",
          "وحين تنتفي الحاجة إلى هذه البيانات — أو عند استلام طلب حذف موثّق منك — نزيلها من أنظمتنا النشطة خلال مدة معقولة.",
        ],
      },
      {
        id: "your-rights",
        heading: "حقوقك في الخصوصية",
        paragraphs: [
          "تبقى دائمًا صاحب القرار فيما تشاركه مع CodeLava. ويمكنك التواصل معنا في أي وقت من أجل:",
        ],
        bullets: [
          "الاستفسار عن بيانات التواصل أو المرفقات التي نحتفظ بها بشأن طلبك.",
          "طلب تصحيح أي بيانات غير دقيقة أو تحديث معلومات تواصلك.",
          "طلب حذف سجل استفساراتك والملفات المرفقة بمشروعك.",
          "طلب توقيع اتفاقية عدم إفصاح (NDA) متبادلة قبل مشاركة تفاصيل تقنية أو تجارية حساسة.",
        ],
      },
      {
        id: "privacy-requests",
        heading: "تحديثات السياسة وطلبات الخصوصية",
        paragraphs: [
          "قد نحدّث سياسة الخصوصية هذه مع تطوّر خدماتنا أو أدواتنا أو المتطلبات القانونية. وعند إجراء أي تعديل جوهري، نحدّث تاريخ آخر مراجعة الظاهر في أعلى هذه الصفحة.",
          "لطرح أي سؤال حول كيفية تعاملنا مع بياناتك، أو لممارسة حق الاطّلاع أو التصحيح أو الحذف، تواصل مع فريق CodeLava مباشرة عبر بطاقة التواصل أدناه.",
        ],
      },
    ] satisfies readonly PrivacyFallbackSection[],
    request: "تواصل مع CodeLava",
  },
} as const;
