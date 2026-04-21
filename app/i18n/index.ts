import * as Localization from "expo-localization";
import { I18n } from "i18n-js";
import en from "./locales/en";
import pl from "./locales/pl";
import ukr from "./locales/ukr";

const i18n = new I18n({ en, ukr, pl });

// язык устройства, английский по дефолту
i18n.locale = Localization.getLocales()[0]?.languageCode ?? "ukr";
i18n.enableFallback = true;
i18n.defaultLocale = "ukr";

export default i18n;

// хелпер для интерполяции {{code}}
export const t = (key: string, options?: Record<string, string>) =>
  i18n.t(key, options);
