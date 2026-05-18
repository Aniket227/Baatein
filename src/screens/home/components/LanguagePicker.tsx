import React, { useState } from "react";
import { palette } from "../../../theme/palette";
import { CustomPicker } from "../../../components/common/CustomPicker";
import { useTranslation } from "react-i18next";

export const LanguagePicker = () => {
  const [selectedLanguage, setSelectedLanguage] = useState("");
  const { t } = useTranslation();
  const languages = [
    { label: "Hindi", value: "hindi" },
    { label: "English", value: "english" },
    { label: "Marathi", value: "marathi" },
    { label: "Gujarati", value: "gujarati" },
  ];

  return (
    <CustomPicker
      label={t('home.Chat_With_People')}
      options={languages}
      selectedValue={selectedLanguage}
      onValueChange={setSelectedLanguage}
    />
  );
};
