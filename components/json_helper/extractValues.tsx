import { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  ScrollView,
} from "react-native";
import * as Clipboard from "expo-clipboard";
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
} from "./theme";

interface ExtractValuesProps {
  /** Optional: called with the extracted array when user clicks Extract */
  onExtracted?: (values: any[]) => void;
}

export function ExtractValues({ onExtracted }: ExtractValuesProps) {
  const { width } = useWindowDimensions();
  const isSmall = width < 768;

  const [rawInput, setRawInput] = useState("");
  const [parsedData, setParsedData] = useState<Record<string, any>[] | null>(null);
  const [parseError, setParseError] = useState("");
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [result, setResult] = useState<string>("");
  const [copied, setCopied] = useState(false);

  // All available keys from parsed data
  const availableKeys = useMemo(() => {
    if (!parsedData || parsedData.length === 0) return [];
    const keySet = new Set<string>();
    for (const item of parsedData) {
      for (const key of Object.keys(item)) {
        keySet.add(key);
      }
    }
    return Array.from(keySet);
  }, [parsedData]);

  // Detect value type for a key (for display hint)
  const keyTypeHint = useMemo(() => {
    if (!parsedData || !selectedKey) return "";
    const sample = parsedData.find((item) => item[selectedKey] !== undefined);
    if (!sample) return "";
    const val = sample[selectedKey];
    return typeof val;
  }, [parsedData, selectedKey]);

  const handleParse = () => {
    setParseError("");
    setParsedData(null);
    setSelectedKey(null);
    setResult("");

    let text = rawInput.trim();
    if (!text) {
      setParseError("Please paste an array of objects.");
      return;
    }

    // Try to fix common non-JSON formats:
    // - Unquoted keys:  { name: "ja" }  →  { "name": "ja" }
    // - Trailing commas
    // - Single quotes → double quotes
    try {
      // First try standard JSON parse
      const data = JSON.parse(text);
      if (!Array.isArray(data)) {
        setParseError("Input must be an array of objects.");
        return;
      }
      if (data.length === 0 || typeof data[0] !== "object" || data[0] === null) {
        setParseError("Array must contain objects.");
        return;
      }
      setParsedData(data);
      return;
    } catch {
      // Not valid JSON, try to fix common JS object syntax
    }

    try {
      // Remove trailing semicolons
      text = text.replace(/;\s*$/, "");
      // Wrap in parentheses for eval-like parsing via Function constructor
      // This handles unquoted keys, single quotes, trailing commas, etc.
      const fn = new Function(`return (${text})`);
      const data = fn();
      if (!Array.isArray(data)) {
        setParseError("Input must be an array of objects.");
        return;
      }
      if (data.length === 0 || typeof data[0] !== "object" || data[0] === null) {
        setParseError("Array must contain objects.");
        return;
      }
      setParsedData(data);
    } catch (e: any) {
      setParseError(`Parse error: ${e.message || "Invalid input"}`);
    }
  };

  const handleExtract = () => {
    if (!parsedData || !selectedKey) return;
    const values = parsedData
      .map((item) => item[selectedKey])
      .filter((v) => v !== undefined);
    const json = JSON.stringify(values);
    setResult(json);
    setCopied(false);
    onExtracted?.(values);
  };

  const handleCopy = async () => {
    if (!result) return;
    await Clipboard.setStringAsync(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setRawInput("");
    setParsedData(null);
    setParseError("");
    setSelectedKey(null);
    setResult("");
    setCopied(false);
  };

  const fs = isSmall ? 12 : 13;

  return (
    <View style={jhCard(isSmall)}>
      <TextInput
        value={rawInput}
        onChangeText={setRawInput}
        placeholder={'Paste array of objects, e.g.\n[{ name: "ja" }, { name: "zh" }]'}
        placeholderTextColor={JH.colors.placeholder}
        multiline
        style={{
          ...jhInput(isSmall),
          minHeight: isSmall ? 90 : 110,
          textAlignVertical: "top",
          fontFamily: "monospace",
          marginBottom: isSmall ? 10 : 12,
        }}
      />

      <View style={{ flexDirection: "row", gap: 10, marginBottom: isSmall ? 10 : 12 }}>
        <TouchableOpacity onPress={handleParse} style={jhPrimaryBtn(isSmall)}>
          <Text style={{ ...jhBtnText(), fontSize: fs }}>Parse</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={handleClear} style={jhSecondaryBtn(isSmall)}>
          <Text style={jhSecondaryBtnText(fs)}>Clear</Text>
        </TouchableOpacity>
      </View>

      {parseError ? (
        <Text
          style={{
            fontSize: fs,
            color: JH.colors.danger,
            marginBottom: isSmall ? 10 : 12,
            padding: 12,
            backgroundColor: JH.colors.dangerBg,
            borderRadius: 10,
            borderWidth: 1,
            borderColor: JH.colors.dangerBorder,
            fontWeight: "500",
          }}
        >
          {parseError}
        </Text>
      ) : null}

      {parsedData && availableKeys.length > 0 ? (
        <View style={{ ...jhMutedBox(isSmall), marginBottom: isSmall ? 10 : 12 }}>
          <Text style={[jhHint(), { fontWeight: "600", marginBottom: isSmall ? 8 : 10 }]}>
            Select a field ({parsedData.length} objects found)
          </Text>

          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: isSmall ? 8 : 10 }}>
            {availableKeys.map((key) => {
              const isSelected = selectedKey === key;
              return (
                <TouchableOpacity
                  key={key}
                  onPress={() => {
                    setSelectedKey(key);
                    setResult("");
                    setCopied(false);
                  }}
                  style={jhPill(isSelected, isSmall)}
                >
                  <Text style={jhPillText(isSelected, isSmall)}>{key}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {selectedKey ? (
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                marginTop: isSmall ? 12 : 14,
                flexWrap: "wrap",
              }}
            >
              <TouchableOpacity onPress={handleExtract} style={jhPrimaryBtn(isSmall)}>
                <Text style={{ ...jhBtnText(), fontSize: fs }}>
                  Extract &quot;{selectedKey}&quot;
                </Text>
              </TouchableOpacity>
              {keyTypeHint ? (
                <Text style={{ ...jhHint(), fontSize: fs }}>type: {keyTypeHint}</Text>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}

      {result ? (
        <View
          style={{
            backgroundColor: JH.colors.primarySoft,
            borderRadius: 12,
            padding: isSmall ? 12 : 16,
            borderWidth: 1,
            borderColor: JH.colors.border,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: isSmall ? 8 : 10,
            }}
          >
            <Text style={{ fontSize: fs, fontWeight: "600", color: JH.colors.primary }}>
              Result
            </Text>
            <TouchableOpacity
              onPress={handleCopy}
              style={{
                ...jhSecondaryBtn(isSmall),
                paddingVertical: isSmall ? 6 : 7,
                paddingHorizontal: isSmall ? 12 : 16,
                backgroundColor: copied ? JH.colors.primary : JH.colors.surface,
                borderColor: copied ? JH.colors.primary : JH.colors.border,
              }}
            >
              <Text
                style={{
                  color: copied ? "#fff" : JH.colors.primary,
                  fontSize: isSmall ? 11 : 12,
                  fontWeight: "600",
                }}
              >
                {copied ? "✓ Copied" : "Copy"}
              </Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal>
            <Text
              selectable
              style={{
                fontSize: fs,
                color: JH.colors.textSecondary,
                fontFamily: "monospace",
              }}
            >
              {result}
            </Text>
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}
