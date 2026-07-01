import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Alert,
  useWindowDimensions,
} from "react-native";
import {
  JH,
  jhBtnText,
  jhControlCard,
  jhHint,
  jhInput,
  jhPrimaryBtn,
  jhSecondaryBtn,
  jhSecondaryBtnText,
  jhTitle,
} from "./theme";

interface ArrayMaxLenControlProps {
  data: any;
  onTruncated: (newData: any) => void;
  compact?: boolean;
}

/**
 * Traverse the JSON data and truncate arrays that exceed `maxLen`.
 *
 * - When `deep` is false (default): only truncate arrays that are direct
 *   property values of an object (i.e. the first layer of arrays).
 *   The items *inside* those arrays are left untouched.
 *
 * - When `deep` is true: recursively truncate every array at every depth,
 *   including arrays nested inside array items, sub-objects, etc.
 *
 * `isTopLevelArray` is an internal flag: when the root `value` itself is an
 * array we still need to walk into it even in shallow mode.
 */
function truncateArrays(
  value: any,
  maxLen: number,
  deep: boolean,
  isTopLevelArray = false
): any {
  if (value === null || value === undefined) return value;

  if (Array.isArray(value)) {
    // Truncate the array itself (unless it's the root wrapper in shallow mode
    // — we still truncate it because the user explicitly asked to limit arrays).
    const sliced = value.length > maxLen ? value.slice(0, maxLen) : [...value];

    if (deep) {
      // Deep mode: recurse into every item
      return sliced.map((item) => truncateArrays(item, maxLen, true));
    }

    if (isTopLevelArray) {
      // Root value is itself an array — walk items to truncate their direct
      // array properties (shallow, one more level).
      return sliced.map((item) => truncateArrays(item, maxLen, false));
    }

    // Shallow mode & this is a nested array value → already sliced, stop here.
    return sliced;
  }

  if (typeof value === "object") {
    const out: Record<string, any> = {};
    for (const key of Object.keys(value)) {
      const child = value[key];
      if (deep) {
        out[key] = truncateArrays(child, maxLen, true);
      } else if (Array.isArray(child)) {
        // Shallow mode: truncate this direct-child array, but do NOT recurse
        // deeper into its items.
        out[key] =
          child.length > maxLen ? child.slice(0, maxLen) : [...child];
      } else if (typeof child === "object" && child !== null) {
        // Shallow mode: still need to walk objects at this level to find their
        // direct array children — but only one level of object nesting.
        out[key] = truncateArrays(child, maxLen, false);
      } else {
        out[key] = child;
      }
    }
    return out;
  }

  return value;
}

export function ArrayMaxLenControl({
  data,
  onTruncated,
  compact = false,
}: ArrayMaxLenControlProps) {
  const { width } = useWindowDimensions();
  const isStacked = width < 768 || compact;

  const [maxLen, setMaxLen] = useState<string>("");
  const [deep, setDeep] = useState<boolean>(false);

  const handleConfirm = () => {
    const len = parseInt(maxLen, 10);
    if (isNaN(len) || len <= 0) {
      Alert.alert("Invalid Input", "Please enter a valid positive number.");
      return;
    }
    const result = truncateArrays(data, len, deep, Array.isArray(data));
    onTruncated(result);
  };

  const handleReset = () => {
    setMaxLen("");
  };

  const fs = isStacked ? 12 : 13;

  const checkbox = (
    <TouchableOpacity
      onPress={() => setDeep((prev) => !prev)}
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        marginTop: isStacked ? 10 : 0,
      }}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 20,
          height: 20,
          borderRadius: 6,
          borderWidth: 2,
          borderColor: deep ? JH.colors.primary : JH.colors.border,
          backgroundColor: deep ? JH.colors.primary : JH.colors.surface,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {deep && (
          <Text
            style={{
              color: "#fff",
              fontSize: 13,
              fontWeight: "800",
              lineHeight: 15,
              marginTop: -1,
            }}
          >
            ✓
          </Text>
        )}
      </View>
      <Text
        style={{
          fontSize: fs,
          color: JH.colors.textSecondary,
          fontWeight: "500",
        }}
      >
        Deep (include nested sub-arrays)
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={jhControlCard(isStacked)}>
      <Text style={[jhTitle(isStacked), { marginBottom: 4 }]}>Array Max Length</Text>
      <Text style={[jhHint(), { marginBottom: isStacked ? 10 : 12 }]}>
        Truncate arrays to the specified max length. By default only first-level
        arrays are truncated; enable "Deep" to also truncate nested sub-arrays.
      </Text>

      {isStacked ? (
        <View>
          <TextInput
            value={maxLen}
            onChangeText={setMaxLen}
            placeholder="Max array length (e.g. 5)"
            placeholderTextColor={JH.colors.placeholder}
            keyboardType="numeric"
            style={{ ...jhInput(isStacked), marginBottom: 10 }}
          />
          {checkbox}
          <View style={{ flexDirection: "row", gap: 10, marginTop: 10 }}>
            <TouchableOpacity onPress={handleConfirm} style={{ flex: 1, ...jhPrimaryBtn(isStacked) }}>
              <Text style={{ ...jhBtnText(), fontSize: fs }}>Truncate</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleReset} style={jhSecondaryBtn(isStacked)}>
              <Text style={jhSecondaryBtnText(fs)}>Reset</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <TextInput
              value={maxLen}
              onChangeText={setMaxLen}
              placeholder="Max array length (e.g. 5)"
              placeholderTextColor={JH.colors.placeholder}
              keyboardType="numeric"
              style={{ flex: 1, minWidth: 140, maxWidth: 220, ...jhInput(isStacked) }}
            />
            <TouchableOpacity onPress={handleConfirm} style={jhPrimaryBtn(isStacked)}>
              <Text style={{ ...jhBtnText(), fontSize: fs }}>Truncate</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleReset} style={jhSecondaryBtn(isStacked)}>
              <Text style={jhSecondaryBtnText(fs)}>Reset</Text>
            </TouchableOpacity>
          </View>
          <View style={{ marginTop: 12 }}>{checkbox}</View>
        </View>
      )}
    </View>
  );
}
