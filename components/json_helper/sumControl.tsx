import { useState, useEffect, useMemo } from "react";
import { View, Text, TouchableOpacity, useWindowDimensions } from "react-native";
import {
  JH,
  jhControlCard,
  jhMutedBox,
  jhPill,
  jhPillText,
  jhTitle,
} from "./theme";

interface SumControlProps {
  availableKeys: string[];
  data: Record<string, any>[] | null;
  compact?: boolean;
}

export function SumControl({ availableKeys, data, compact = false }: SumControlProps) {
  const { width } = useWindowDimensions();
  const isStacked = width < 768 || compact;

  const [selectedSumKeys, setSelectedSumKeys] = useState<string[]>([]);

  const numericKeys = useMemo(() => {
    if (!Array.isArray(data) || data.length === 0) return [];
    return availableKeys.filter((key) =>
      data.some((row) => typeof row[key] === "number")
    );
  }, [availableKeys, data]);

  useEffect(() => {
    setSelectedSumKeys((prev) => prev.filter((k) => numericKeys.includes(k)));
  }, [numericKeys]);

  const sumResults = useMemo(() => {
    if (!Array.isArray(data) || selectedSumKeys.length === 0) return {};
    const results: Record<string, { sum: number; count: number; avg: number }> = {};
    for (const key of selectedSumKeys) {
      let sum = 0;
      let count = 0;
      for (const row of data) {
        if (typeof row[key] === "number") {
          sum += row[key];
          count++;
        }
      }
      const avg = count > 0 ? sum / count : 0;
      results[key] = {
        sum: Math.round(sum * 1e10) / 1e10,
        count,
        avg: Math.round(avg * 1e10) / 1e10,
      };
    }
    return results;
  }, [data, selectedSumKeys]);

  const toggleSumKey = (key: string) => {
    setSelectedSumKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  if (numericKeys.length === 0) return null;

  const fs = isStacked ? 12 : 13;

  return (
    <View style={jhControlCard(isStacked)}>
      <Text style={[jhTitle(isStacked), { marginBottom: isStacked ? 10 : 12 }]}>
        Aggregate
      </Text>

      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: isStacked ? 8 : 10 }}>
        {numericKeys.map((key) => {
          const isSelected = selectedSumKeys.includes(key);
          return (
            <TouchableOpacity
              key={key}
              onPress={() => toggleSumKey(key)}
              style={jhPill(isSelected, isStacked)}
            >
              <Text style={jhPillText(isSelected, isStacked)}>Σ {key}</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {selectedSumKeys.length > 0 && (
        <View style={{ ...jhMutedBox(isStacked), marginTop: isStacked ? 12 : 14 }}>
          {selectedSumKeys.map((key, idx) => {
            const r = sumResults[key];
            if (!r) return null;
            const isLast = idx === selectedSumKeys.length - 1;
            return (
              <View
                key={key}
                style={{
                  flexDirection: isStacked ? "column" : "row",
                  alignItems: isStacked ? "flex-start" : "center",
                  gap: isStacked ? 6 : 20,
                  paddingVertical: isStacked ? 8 : 10,
                  borderBottomWidth: isLast ? 0 : 1,
                  borderBottomColor: JH.colors.border,
                }}
              >
                <Text
                  style={{
                    fontWeight: "600",
                    fontSize: fs,
                    color: JH.colors.primary,
                    minWidth: isStacked ? undefined : 100,
                  }}
                >
                  {key}
                </Text>
                <View style={{ flexDirection: "row", gap: isStacked ? 14 : 24, flexWrap: "wrap" }}>
                  {[
                    { label: "SUM", value: r.sum },
                    { label: "AVG", value: r.avg },
                    { label: "COUNT", value: r.count },
                  ].map(({ label, value }) => (
                    <Text key={label} style={{ fontSize: fs, color: JH.colors.textSecondary }}>
                      <Text style={{ color: JH.colors.placeholder, fontWeight: "600" }}>{label} </Text>
                      <Text style={{ fontWeight: "600", color: JH.colors.text }}>{value}</Text>
                    </Text>
                  ))}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}
