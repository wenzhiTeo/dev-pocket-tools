import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, useWindowDimensions } from "react-native";
import {
  JH,
  jhBtnText,
  jhControlCard,
  jhInput,
  jhPrimaryBtn,
  jhTitle,
  jhToggle,
  jhToggleText,
} from "./theme";

type OrderDirection = "ASC" | "DESC";

interface OrderBoxProps<T extends Record<string, any>> {
  availableKeys: (keyof T)[];
  data: T[];
  onOrdered: (newData: T[]) => void;
  compact?: boolean;
}

export function OrderControl<T extends Record<string, any>>({
  availableKeys,
  data,
  onOrdered,
  compact = false,
}: OrderBoxProps<T>) {
  const { width } = useWindowDimensions();
  const isStacked = width < 768 || compact;

  const [orderKey, setOrderKey] = useState<string>("");
  const [orderDirection, setOrderDirection] = useState<OrderDirection>("ASC");

  function reorder(src: T[], key: keyof T, direction: OrderDirection = "ASC"): T[] {
    const arr = JSON.parse(JSON.stringify(src)) as T[];
    return arr.sort((a, b) => {
      const valA = a[key];
      const valB = b[key];
      if (valA == null || valB == null) return 0;
      if (typeof valA === "number" && typeof valB === "number") {
        return direction === "ASC" ? valA - valB : valB - valA;
      }
      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();
      if (strA < strB) return direction === "ASC" ? -1 : 1;
      if (strA > strB) return direction === "ASC" ? 1 : -1;
      return 0;
    });
  }

  const handleConfirm = () => {
    if (!availableKeys.includes(orderKey as keyof T)) {
      Alert.alert("Invalid Key", `"${orderKey}" is not in available keys.`);
      return;
    }
    if (!Array.isArray(data)) return;
    const ordered = reorder(data, orderKey as keyof T, orderDirection);
    onOrdered(ordered);
  };

  const fs = isStacked ? 12 : 13;

  const dirBtn = (dir: OrderDirection, label: string) => {
    const active = orderDirection === dir;
    return (
      <TouchableOpacity
        onPress={() => setOrderDirection(dir)}
        style={{ flex: isStacked ? 1 : undefined, ...jhToggle(active, isStacked) }}
      >
        <Text style={jhToggleText(active, fs)}>{label}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={jhControlCard(isStacked)}>
      <Text style={[jhTitle(isStacked), { marginBottom: isStacked ? 10 : 12 }]}>Sort</Text>

      {isStacked ? (
        <View>
          <TextInput
            value={orderKey}
            onChangeText={setOrderKey}
            placeholder="Enter sort key"
            placeholderTextColor={JH.colors.placeholder}
            style={{ ...jhInput(isStacked), marginBottom: 10 }}
          />
          <View style={{ flexDirection: "row", gap: 8 }}>
            {dirBtn("ASC", "↑ ASC")}
            {dirBtn("DESC", "↓ DESC")}
            <TouchableOpacity onPress={handleConfirm} style={{ flex: 1, ...jhPrimaryBtn(isStacked) }}>
              <Text style={{ ...jhBtnText(), fontSize: fs }}>Sort</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <TextInput
            value={orderKey}
            onChangeText={setOrderKey}
            placeholder="Enter sort key"
            placeholderTextColor={JH.colors.placeholder}
            style={{ flex: 1, minWidth: 140, maxWidth: 200, ...jhInput(isStacked) }}
          />
          {dirBtn("ASC", "↑ ASC")}
          {dirBtn("DESC", "↓ DESC")}
          <TouchableOpacity onPress={handleConfirm} style={jhPrimaryBtn(isStacked)}>
            <Text style={{ ...jhBtnText(), fontSize: fs }}>Sort</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
