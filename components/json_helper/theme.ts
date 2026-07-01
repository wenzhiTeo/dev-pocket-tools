import { Platform, ViewStyle, TextStyle } from "react-native";
export const JH = {
  colors: {
    page: "#eef2f6",
    surface: "#ffffff",
    surfaceMuted: "#f8fafc",
    surfaceInset: "#f1f5f9",
    border: "#e2e8f0",
    text: "#0f172a",
    textSecondary: "#475569",
    textMuted: "#64748b",
    placeholder: "#94a3b8",
    primary: "#2563eb",
    primarySoft: "#eff6ff",
    danger: "#dc2626",
    dangerBg: "#fef2f2",
    dangerBorder: "#fecaca",
  },
  radius: { sm: 8, md: 10, lg: 12, xl: 16 },
} as const;

const webBorder = Platform.OS === "web" ? ({ borderStyle: "solid" } as const) : {};

export function jhCard(isSmall: boolean): ViewStyle {
  return {
    backgroundColor: JH.colors.surface,
    borderRadius: JH.radius.xl,
    borderWidth: 1,
    borderColor: JH.colors.border,
    ...webBorder,
    padding: isSmall ? 16 : 20,
    ...(Platform.OS === "web"
      ? { boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06)" }
      : {
          shadowColor: "#0f172a",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.06,
          shadowRadius: 4,
          elevation: 1,
        }),
  };
}

export function jhControlCard(isSmall: boolean): ViewStyle {
  return {
    ...jhCard(isSmall),
    padding: isSmall ? 14 : 16,
    marginBottom: 0,
  };
}

export function jhTitle(isSmall: boolean): TextStyle {
  return {
    fontSize: isSmall ? 14 : 15,
    fontWeight: "600",
    color: JH.colors.text,
    letterSpacing: -0.2,
  } as TextStyle;
}

export function jhSectionLabel(isSmall: boolean): TextStyle {
  return {
    fontSize: isSmall ? 11 : 12,
    fontWeight: "600",
    color: JH.colors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.6,
    marginBottom: isSmall ? 8 : 10,
  };
}

export function jhHint(): TextStyle {
  return {
    fontSize: 12,
    color: JH.colors.textMuted,
    fontWeight: "500",
  } as TextStyle;
}

export function jhPill(selected: boolean, isSmall: boolean): ViewStyle {
  return {
    paddingVertical: isSmall ? 7 : 8,
    paddingHorizontal: isSmall ? 12 : 14,
    borderRadius: JH.radius.lg,
    backgroundColor: selected ? JH.colors.primary : JH.colors.surfaceInset,
    borderWidth: 1,
    borderColor: selected ? JH.colors.primary : JH.colors.border,
    ...webBorder,
  };
}

export function jhPillText(selected: boolean, isSmall: boolean): TextStyle {
  return {
    color: selected ? "#fff" : JH.colors.textSecondary,
    fontSize: isSmall ? 12 : 13,
    fontWeight: "600",
  };
}

export function jhToggle(active: boolean, isSmall: boolean): ViewStyle {
  return {
    paddingVertical: isSmall ? 9 : 9,
    paddingHorizontal: isSmall ? 0 : 16,
    borderRadius: JH.radius.lg,
    backgroundColor: active ? JH.colors.primary : JH.colors.surfaceInset,
    borderWidth: 1,
    borderColor: active ? JH.colors.primary : JH.colors.border,
    alignItems: "center",
    ...webBorder,
  };
}

export function jhToggleText(active: boolean, fs: number): TextStyle {
  return {
    color: active ? "#fff" : JH.colors.textSecondary,
    fontSize: fs,
    fontWeight: "600",
  };
}

export function jhInput(isSmall: boolean): TextStyle {
  return {
    borderWidth: 1,
    borderColor: JH.colors.border,
    borderRadius: JH.radius.lg,
    paddingVertical: isSmall ? 9 : 10,
    paddingHorizontal: 14,
    fontSize: isSmall ? 12 : 13,
    backgroundColor: JH.colors.surface,
    color: JH.colors.text,
  } as TextStyle;
}

export function jhPrimaryBtn(isSmall: boolean): ViewStyle {
  return {
    paddingVertical: isSmall ? 9 : 10,
    paddingHorizontal: isSmall ? 16 : 20,
    borderRadius: JH.radius.lg,
    backgroundColor: JH.colors.primary,
    alignItems: "center",
  };
}

export function jhSecondaryBtn(isSmall: boolean): ViewStyle {
  return {
    paddingVertical: isSmall ? 9 : 10,
    paddingHorizontal: isSmall ? 14 : 18,
    borderRadius: JH.radius.lg,
    backgroundColor: JH.colors.surfaceInset,
    borderWidth: 1,
    borderColor: JH.colors.border,
    alignItems: "center",
    ...webBorder,
  };
}

export function jhMutedBox(isSmall: boolean): ViewStyle {
  return {
    backgroundColor: JH.colors.surfaceMuted,
    borderRadius: JH.radius.lg,
    borderWidth: 1,
    borderColor: JH.colors.border,
    padding: isSmall ? 12 : 14,
    ...webBorder,
  };
}

export function jhBtnText(): TextStyle {
  return { color: "#fff", fontWeight: "600" };
}

export function jhSecondaryBtnText(fs: number): TextStyle {
  return { color: JH.colors.textSecondary, fontSize: fs, fontWeight: "600" };
}
