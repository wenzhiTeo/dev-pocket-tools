import { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, useWindowDimensions } from "react-native";
import {
  JH,
  jhBtnText,
  jhControlCard,
  jhInput,
  jhPrimaryBtn,
  jhTitle,
} from "./theme";

interface SliceControlProps {
  data: any;
  onSliced: (newData: any) => void;
  compact?: boolean;
}

export function SliceControl({
  data,
  onSliced,
  compact = false,
}: SliceControlProps) {
  const { width } = useWindowDimensions();
  const isStacked = width < 768 || compact;

  const [sliceCount, setSliceCount] = useState<string>("");

  if (!Array.isArray(data)) return null;

  const handleConfirm = () => {
    const count = parseInt(sliceCount, 10);
    if (isNaN(count) || count <= 0) {
      Alert.alert("Invalid Input", "Please enter a valid positive number.");
      return;
    }
    const sliced = data.slice(0, count);
    onSliced(sliced);
  };

  const fs = isStacked ? 12 : 13;

  return (
    <View style={jhControlCard(isStacked)}>
      <Text style={[jhTitle(isStacked), { marginBottom: isStacked ? 10 : 12 }]}>
        Slice Array (Total length: {data.length})
      </Text>

      {isStacked ? (
        <View>
          <TextInput
            value={sliceCount}
            onChangeText={setSliceCount}
            placeholder="Keep first N items"
            placeholderTextColor={JH.colors.placeholder}
            keyboardType="numeric"
            style={{ ...jhInput(isStacked), marginBottom: 10 }}
          />
          <TouchableOpacity onPress={handleConfirm} style={jhPrimaryBtn(isStacked)}>
            <Text style={{ ...jhBtnText(), fontSize: fs }}>Slice</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <TextInput
            value={sliceCount}
            onChangeText={setSliceCount}
            placeholder="Keep first N items"
            placeholderTextColor={JH.colors.placeholder}
            keyboardType="numeric"
            style={{ flex: 1, minWidth: 140, maxWidth: 200, ...jhInput(isStacked) }}
          />
          <TouchableOpacity onPress={handleConfirm} style={jhPrimaryBtn(isStacked)}>
            <Text style={{ ...jhBtnText(), fontSize: fs }}>Slice</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
