import type { Locale } from "@/i18n/config";

/*
 * Messages renvoyés par les server actions admin : rédigés en français (langue source),
 * traduits à l’affichage. Clé = texte français exact ; valeur = [en, ar, tn].
 * shortcut: table « gettext » plutôt que des codes partout ; un message absent s’affiche en français.
 */
const MSG: Record<string, [string, string, string]> = {
  "Enregistré.": ["Saved.", "تم الحفظ.", "تسجّل."],
  "Brouillon enregistré.": ["Draft saved.", "تم حفظ المسودة.", "المسودّة تسجّلت."],
  "Produit publié.": ["Product published.", "تم نشر المنتج.", "البرودوي تنشر."],
  "Indiquez une remise ou cochez « Livraison offerte ».": ["Enter a discount or tick “Free delivery”.", "أدخل خصمًا أو فعّل «توصيل مجاني».", "حط تخفيض ولا اختار «توصيل بلاش»."],
  "Produit supprimé.": ["Product deleted.", "تم حذف المنتج.", "البرودوي تفسخ."],
  "Produit déjà commandé : archivé au lieu d’être supprimé.": ["Product already ordered: archived instead of deleted.", "المنتج مطلوب سابقًا: تمت أرشفته بدل حذفه.", "البرودوي تطلب قبل: تأرشف عوض ما يتفسخ."],
  "Produit archivé.": ["Product archived.", "تمت أرشفة المنتج.", "البرودوي تأرشف."],
  "Ambiance enregistrée.": ["Mood saved.", "تم حفظ الأجواء.", "الجو تسجّل."],
  "Catégorie enregistrée.": ["Category saved.", "تم حفظ الفئة.", "الصنف تسجّل."],
  "Code supprimé.": ["Code deleted.", "تم حذف الرمز.", "الكود تمسح."],
  "Contenu enregistré.": ["Content saved.", "تم حفظ المحتوى.", "المحتوى تسجّل."],
  "Illustration temporaire ajoutée.": ["Temporary visual added.", "تمت إضافة صورة مؤقتة.", "تزادت تصويرة مؤقتة."],
  "Image ajoutée.": ["Image added.", "تمت إضافة الصورة.", "التصويرة تزادت."],
  "Invitation envoyée. Attribuez ensuite un rôle dans la liste.": ["Invitation sent. Then assign a role in the list.", "تم إرسال الدعوة. أسند بعدها دورًا من القائمة.", "الدعوة تبعثت. مبعد اعطيه دور من الليستة."],
  "Paramètres enregistrés.": ["Settings saved.", "تم حفظ الإعدادات.", "الإعدادات تسجّلت."],
  "Rôle mis à jour.": ["Role updated.", "تم تحديث الدور.", "الدور تبدّل."],
  "Statut mis à jour.": ["Status updated.", "تم تحديث الحالة.", "الحالة تبدّلت."],
  "Tarifs de livraison enregistrés.": ["Shipping rates saved.", "تم حفظ تعريفات التوصيل.", "سوم التوصيل تسجّل."],
  "Ambiances enregistrées.": ["Moods saved.", "تم حفظ الأجواء.", "الأجواء تسجّلت."],
  "Visuel chargé — enregistrez pour l’appliquer.": ["Visual uploaded — save to apply it.", "تم رفع الصورة — احفظ لتطبيقها.", "التصويرة طلعت — سجّل باش تتطبّق."],
  "Image chargée — enregistrez pour l’appliquer.": ["Image uploaded — save to apply it.", "تم رفع الصورة — احفظ لتطبيقها.", "التصويرة طلعت — سجّل باش تتطبّق."],
  "Si un compte existe pour cet email, un lien de réinitialisation vient d’être envoyé.": ["If an account exists for this email, a reset link has just been sent.", "إذا كان هناك حساب بهذا البريد، فقد أُرسل رابط إعادة التعيين.", "كان ثمّا كونت بالإيمايل هذا، الليان تبعث."],
  // Erreurs
  "Requête invalide.": ["Invalid request.", "طلب غير صالح.", "طلب موش صحيح."],
  "Données invalides.": ["Invalid data.", "بيانات غير صالحة.", "معطيات موش صحيحة."],
  "Email invalide.": ["Invalid email.", "بريد إلكتروني غير صالح.", "إيمايل موش صحيح."],
  "Mot de passe requis.": ["Password required.", "كلمة المرور مطلوبة.", "كلمة السر لازمة."],
  "Identifiants incorrects.": ["Incorrect credentials.", "بيانات الدخول غير صحيحة.", "المعطيات موش صحاح."],
  "Trop de tentatives. Réessayez dans 15 minutes.": ["Too many attempts. Try again in 15 minutes.", "محاولات كثيرة. أعد المحاولة بعد 15 دقيقة.", "برشا محاولات. عاود بعد 15 دقيقة."],
  "Trop de demandes. Réessayez plus tard.": ["Too many requests. Try again later.", "طلبات كثيرة. أعد المحاولة لاحقًا.", "برشا طلبات. عاود مبعد."],
  "10 caractères minimum.": ["10 characters minimum.", "10 أحرف على الأقل.", "10 حروف على الأقل."],
  "Les mots de passe ne correspondent pas.": ["Passwords do not match.", "كلمتا المرور غير متطابقتين.", "كلمات السر موش كيف كيف."],
  "Lien expiré ou invalide. Recommencez la procédure.": ["Link expired or invalid. Start again.", "الرابط منتهي أو غير صالح. أعد الإجراء.", "الليان فات وقتو. عاود من الأول."],
  "60 caractères maximum par bénéfice.": ["60 characters max per benefit.", "60 حرفًا كحد أقصى لكل ميزة.", "60 حرف ماكسيموم لكل ميزة."],
  "Fichier ou produit invalide.": ["Invalid file or product.", "ملف أو منتج غير صالح.", "فيشي ولا برودوي موش صحيح."],
  "Image vide ou trop lourde (5 Mo maximum).": ["Empty or too large image (5 MB max).", "صورة فارغة أو كبيرة جدًا (5 ميغابايت كحد أقصى).", "تصويرة فارغة ولا تقيلة برشا (5 ميغا ماكسيموم)."],
  "Format non pris en charge (JPEG, PNG, WebP ou AVIF).": ["Unsupported format (JPEG, PNG, WebP or AVIF).", "صيغة غير مدعومة (JPEG أو PNG أو WebP أو AVIF).", "الفورما موش مقبولة (JPEG، PNG، WebP ولا AVIF)."],
  "Prix > 0 requis.": ["Price > 0 required.", "السعر يجب أن يكون أكبر من 0.", "السوم لازم أكثر من 0."],
  "3 décimales maximum.": ["3 decimals maximum.", "3 أرقام عشرية كحد أقصى.", "3 أرقام بعد الفاصل ماكسيموم."],
  "SKU requis.": ["SKU required.", "SKU مطلوب.", "SKU لازم."],
  "SKU : lettres, chiffres, - et _.": ["SKU: letters, digits, - and _.", "SKU: حروف وأرقام و- و_.", "SKU: حروف، أرقام، - و_."],
  "Nom requis.": ["Name required.", "الاسم مطلوب.", "الإسم لازم."],
  "Slug invalide.": ["Invalid slug.", "Slug غير صالح.", "Slug موش صحيح."],
  "Slug : minuscules, chiffres et tirets.": ["Slug: lowercase, digits and hyphens.", "Slug: حروف صغيرة وأرقام وشرطات.", "Slug: حروف صغار، أرقام و-."],
  "Au moins une variante.": ["At least one variant.", "متغيّر واحد على الأقل.", "فاريونت وحدة على الأقل."],
  "Une seule variante par défaut.": ["Only one default variant.", "متغيّر افتراضي واحد فقط.", "فاريونت وحدة برك par défaut."],
  "SKU en double.": ["Duplicate SKU.", "SKU مكرر.", "SKU معاود."],
  "Le prix barré doit être supérieur au prix de vente.": ["Compare-at price must be higher than the selling price.", "يجب أن يكون السعر قبل الخصم أعلى من سعر البيع.", "السوم القديم لازم أكثر من سوم البيع."],
  "Profil d'inspiration : décrivez une famille olfactive, sans allégation d'authenticité ou d'affiliation.": ["Inspiration profile: describe a scent family, with no claim of authenticity or affiliation.", "ملف الإلهام: صف عائلة عطرية دون ادعاء الأصالة أو الانتماء.", "ملف الإلهام: اوصف عائلة عطرية، من غير ما تقول أصلي ولا تابع لماركة."],
  "La variation doit être non nulle.": ["Change must be non-zero.", "يجب ألا يكون التغيّر صفرًا.", "التبديل لازم موش صفر."],
  "Raison obligatoire (3 caractères min.).": ["Reason required (min. 3 characters).", "السبب إلزامي (3 أحرف على الأقل).", "السبب لازم (3 حروف على الأقل)."],
  "Un pourcentage ne peut pas dépasser 100.": ["A percentage cannot exceed 100.", "لا يمكن أن تتجاوز النسبة 100.", "النسبة ما تنجمش تفوت 100."],
  "La date de fin doit suivre la date de début.": ["End date must follow start date.", "يجب أن يلي تاريخ النهاية تاريخ البداية.", "تاريخ النهاية لازم بعد البداية."],
  "Code : 3 à 32 caractères (A-Z, 0-9, - _).": ["Code: 3 to 32 characters (A-Z, 0-9, - _).", "الرمز: من 3 إلى 32 حرفًا (A-Z، 0-9، - _).", "الكود: من 3 لين 32 حرف (A-Z، 0-9، - _)."],
  "Lien : chemin interne (/boutique) ou https://": ["Link: internal path (/boutique) or https://", "الرابط: مسار داخلي (/boutique) أو https://", "الليان: مسار داخلي (/boutique) ولا https://"],
  "Lien https:// requis.": ["https:// link required.", "رابط https:// مطلوب.", "ليان https:// لازم."],
  "WhatsApp : chiffres uniquement, format international sans + (ex. 216XXXXXXXX).": ["WhatsApp: digits only, international format without + (e.g. 216XXXXXXXX).", "واتساب: أرقام فقط بصيغة دولية دون + (مثال 216XXXXXXXX).", "واتساب: أرقام برك، فورما دولية من غير + (مثلا 216XXXXXXXX)."],
  "Valeur > 0.": ["Value > 0.", "القيمة أكبر من 0.", "القيمة أكثر من 0."],
  "Action impossible. Vérifiez les données saisies.": ["Action failed. Check the data entered.", "تعذّر الإجراء. تحقق من البيانات المدخلة.", "ما نجمناش. ثبّت فالمعطيات."],
  "Une erreur est survenue. Réessayez dans un instant.": ["Something went wrong. Try again shortly.", "حدث خطأ. أعد المحاولة بعد قليل.", "صار مشكل. عاود بعد شوية."],
  "Cette valeur existe déjà (slug, SKU ou code en double).": ["This value already exists (duplicate slug, SKU or code).", "هذه القيمة موجودة مسبقًا (slug أو SKU أو رمز مكرر).", "القيمة هاذي موجودة (slug، SKU ولا كود معاود)."],
  "Élément utilisé ailleurs (commande, produit) : archivez-le plutôt que de le supprimer.": ["Item used elsewhere (order, product): archive it instead of deleting.", "العنصر مستخدم في مكان آخر (طلب، منتج): أرشفه بدل حذفه.", "الحاجة مستعملة فبلاصة أخرى: أرشفها خير ما تمسحها."],
  "Stock insuffisant pour un ou plusieurs articles. Ajustez les quantités puis réessayez.": ["Insufficient stock for one or more items.", "المخزون غير كافٍ لمنتج أو أكثر.", "الستوك ما يكفيش."],
  "Ce changement de statut n'est pas autorisé depuis le statut actuel.": ["This status change is not allowed from the current status.", "تغيير الحالة هذا غير مسموح من الحالة الحالية.", "التبديل هذا ما ينجمش من الحالة هاذي."],
  "Vous n'avez pas les droits pour cette action.": ["You do not have permission for this action.", "ليست لديك صلاحية لهذا الإجراء.", "ما عندكش الحق تعمل هاذي."],
  "Indiquez une raison (3 caractères minimum).": ["Give a reason (min. 3 characters).", "اذكر سببًا (3 أحرف على الأقل).", "اكتب سبب (3 حروف على الأقل)."],
  "Le stock ne peut pas devenir négatif.": ["Stock cannot become negative.", "لا يمكن أن يصبح المخزون سالبًا.", "الستوك ما ينجمش يولّي تحت الصفر."],
  "La variation de stock doit être différente de zéro.": ["Stock change must be non-zero.", "يجب أن يختلف تغيّر المخزون عن الصفر.", "تبديل الستوك لازم موش صفر."],
  "Publication impossible : ajoutez au moins une variante active avec un prix.": ["Cannot publish: add at least one active variant with a price.", "تعذّر النشر: أضف متغيّرًا فعّالًا واحدًا على الأقل بسعر.", "ما ينجمش يتنشر: زيد فاريونت خدّامة بسوم."],
  "Publication impossible : ajoutez une image principale.": ["Cannot publish: add a main image.", "تعذّر النشر: أضف صورة رئيسية.", "ما ينجمش يتنشر: زيد تصويرة رئيسية."],
  "Publication impossible : ajoutez une variante active avec un prix.": ["Cannot publish: add an active variant with a price.", "تعذّر النشر: أضف متغيّرًا فعّالًا بسعر.", "ما ينجمش يتنشر: زيد فاريونت خدّامة بسوم."],
  "Vous ne pouvez pas modifier votre propre rôle.": ["You cannot change your own role.", "لا يمكنك تعديل دورك.", "ما تنجمش تبدّل الدور متاعك."],
  "Utilisateur introuvable.": ["User not found.", "المستخدم غير موجود.", "المستعمل موش موجود."],
};

// Messages avec une partie variable : [regex française, gabarits en/ar/tn avec $1].
const PATTERNS: [RegExp, [string, string, string]][] = [
  [/^Stock mis à jour : (-?\d+)\.$/, ["Stock updated: $1.", "تم تحديث المخزون: $1.", "الستوك تبدّل: $1."]],
  [/^Code (.+) créé\.$/, ["Code $1 created.", "تم إنشاء الرمز $1.", "الكود $1 تعمل."]],
  [/^Valeur invalide : (.*)$/, ["Invalid value: $1", "قيمة غير صالحة: $1", "قيمة موش صحيحة: $1"]],
  [/^Enregistré en brouillon\. (.*)$/, ["Saved as draft. $1", "حُفظ كمسودة. $1", "تسجّل مسودّة. $1"]],
];

const IDX = { en: 0, ar: 1, tn: 2 } as const;

export function translateAdminMsg(text: string | undefined, locale: Locale): string | undefined {
  if (!text || locale === "fr") return text;
  const i = IDX[locale];
  const hit = MSG[text];
  if (hit) return hit[i];
  for (const [re, tpl] of PATTERNS) {
    const m = text.match(re);
    if (m) return tpl[i].replace("$1", translateAdminMsg(m[1], locale) ?? m[1]!);
  }
  return text;
}
