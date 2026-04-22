import * as Localization from "expo-localization";
import { I18n } from "i18n-js";
import en from "./locales/en";
import pl from "./locales/pl";
import ua from "./locales/ua";

const i18n = new I18n({ en, ua, pl });

// язык устройства, английский по дефолту
i18n.locale = Localization.getLocales()[0]?.languageCode ?? "en";
i18n.enableFallback = true;
i18n.defaultLocale = "en";

export default i18n;

// хелпер для интерполяции {{code}}
export const t = (key: string, options?: Record<string, string>) =>
  i18n.t(key, options);
