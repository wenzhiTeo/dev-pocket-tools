import { useCallback, useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import {
  JH,
  jhBtnText,
  jhCard,
  jhHint,
  jhInput,
  jhMutedBox,
  jhPill,
  jhPillText,
  jhPrimaryBtn,
  jhSecondaryBtn,
  jhSecondaryBtnText,
  jhTitle,
  jhToggle,
  jhToggleText,
} from "./theme";

export interface ViewerSettingsValues {
  quotesOnKeys: boolean;
  sortKeys: boolean;
  displayDataTypes: boolean;
  displayObjectSize: boolean;
  indentWidth: number;
  collapseStringsAfterLength: number | false;
  groupArraysAfterLength: number;
}

export const DEFAULT_SETTINGS: ViewerSettingsValues = {
  quotesOnKeys: true,
  sortKeys: false,
  displayDataTypes: false,
  displayObjectSize: false,
  indentWidth: 4,
  collapseStringsAfterLength: false,
  groupArraysAfterLength: 100,
};

interface Props {
  onChange: (settings: ViewerSettingsValues) => void;
}

export function ViewerSettings({ onChange }: Props) {
  const { width } = useWindowDimensions();
  const isSmall = width < 768;

  const [settings, setSettings] =
    useState<ViewerSettingsValues>(DEFAULT_SETTINGS);
  const [draft, setDraft] = useState({
    indentWidth: "4",
    collapseStringsAfterLength: "",
    groupArraysAfterLength: "100",
  });
  const [expanded, setExpanded] = useState(false);

  const update = useCallback(
    (patch: Partial<ViewerSettingsValues>) => {
      setSettings((prev) => {
        const next = { ...prev, ...patch };
        onChange(next);
        return next;
      });
    },
    [onChange]
  );

  const applyNumberSettings = () => {
    const indentWidth = parseInt(draft.indentWidth, 10);
    const groupArraysAfterLength = parseInt(draft.groupArraysAfterLength, 10);
    const collapseStr = draft.collapseStringsAfterLength.trim();
    const collapseStringsAfterLength =
      collapseStr === "" ? false : parseInt(collapseStr, 10);

    const patch: Partial<ViewerSettingsValues> = {};
    if (!isNaN(indentWidth) && indentWidth >= 0)
      patch.indentWidth = indentWidth;
    if (!isNaN(groupArraysAfterLength) && groupArraysAfterLength >= 0)
      patch.groupArraysAfterLength = groupArraysAfterLength;
    if (collapseStringsAfterLength === false) {
      patch.collapseStringsAfterLength = false;
    } else if (
      !isNaN(collapseStringsAfterLength) &&
      collapseStringsAfterLength >= 0
    ) {
      patch.collapseStringsAfterLength = collapseStringsAfterLength;
    }
    update(patch);
  };

  const toggleItems: { key: keyof ViewerSettingsValues; label: string }[] = [
    { key: "quotesOnKeys", label: "Quotes on Keys" },
    { key: "sortKeys", label: "Sort Keys" },
    { key: "displayDataTypes", label: "Data Types" },
    { key: "displayObjectSize", label: "Object Size" },
  ];

  const numberItems: {
    key: keyof ViewerSettingsValues;
    label: string;
    placeholder: string;
  }[] = [
    { key: "indentWidth", label: "Indent Width", placeholder: "4" },
    {
      key: "collapseStringsAfterLength",
      label: "Collapse Strings After",
      placeholder: "-",
    },
    {
      key: "groupArraysAfterLength",
      label: "Group Arrays After",
      placeholder: "100",
    },
  ];

  const fs = isSmall ? 12 : 13;

  return (
    <View style={{ marginBottom: isSmall ? 10 : 12 }}>
      <TouchableOpacity
        onPress={() => setExpanded((v) => !v)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingVertical: 6,
          gap: 6,
        }}
      >
        <Text style={[jhTitle(isSmall), { color: JH.colors.textMuted }]}>
          {expanded ? "▾" : "▸"} Viewer Settings
        </Text>
      </TouchableOpacity>

      {!expanded ? null : (
        <View style={{ ...jhCard(isSmall), marginTop: 8, padding: isSmall ? 14 : 16 }}>
          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              gap: isSmall ? 8 : 10,
              marginBottom: isSmall ? 14 : 16,
            }}
          >
            {toggleItems.map(({ key, label }) => {
              const active = settings[key] as boolean;
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => update({ [key]: !active })}
                  style={jhToggle(active, isSmall)}
                >
                  <Text style={jhToggleText(active, fs)}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={jhMutedBox(isSmall)}>
            <Text style={[jhHint(), { marginBottom: isSmall ? 10 : 12 }]}>
              Changes below take effect on Apply
            </Text>
            <View
              style={{
                flexDirection: isSmall ? "column" : "row",
                gap: isSmall ? 12 : 20,
                flexWrap: "wrap",
                alignItems: isSmall ? "stretch" : "center",
              }}
            >
              {numberItems.map(({ key, label, placeholder }) => {
                const draftKey = key as keyof typeof draft;
                return (
                  <View
                    key={key}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 10,
                    }}
                  >
                    <Text
                      style={{
                        fontSize: fs,
                        color: JH.colors.textSecondary,
                        minWidth: isSmall ? 140 : 160,
                        fontWeight: "500",
                      }}
                    >
                      {label}
                    </Text>
                    <TextInput
                      value={draft[draftKey]}
                      placeholder={placeholder}
                      placeholderTextColor={JH.colors.placeholder}
                      keyboardType="numeric"
                      onChangeText={(text) =>
                        setDraft((prev) => ({ ...prev, [draftKey]: text }))
                      }
                      style={{ ...jhInput(isSmall), width: isSmall ? 80 : 100 }}
                    />
                  </View>
                );
              })}
            </View>

            <TouchableOpacity
              onPress={applyNumberSettings}
              style={{ alignSelf: "flex-end", marginTop: isSmall ? 12 : 14, ...jhPrimaryBtn(isSmall) }}
            >
              <Text style={{ ...jhBtnText(), fontSize: fs }}>Apply</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            onPress={() => {
              setSettings(DEFAULT_SETTINGS);
              setDraft({
                indentWidth: "4",
                collapseStringsAfterLength: "",
                groupArraysAfterLength: "100",
              });
              onChange(DEFAULT_SETTINGS);
            }}
            style={{ alignSelf: "flex-start", marginTop: isSmall ? 14 : 16, ...jhSecondaryBtn(isSmall) }}
          >
            <Text style={jhSecondaryBtnText(fs)}>↺ Reset Defaults</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
