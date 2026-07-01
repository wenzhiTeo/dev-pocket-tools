import {
  Platform,
  TextInput,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import {
  Suspense,
  useEffect,
  useState,
  useRef,
  useCallback,
  lazy,
} from "react";

import { GlobalStyles, GlobalWebStyles } from "@styles/global";
import { OrderControl } from "@/components/json_helper/orderControl";
import { ViewerSettings, ViewerSettingsValues, DEFAULT_SETTINGS } from "@/components/json_helper/viewerSettings";
import { SumControl } from "@/components/json_helper/sumControl";
import { ExtractValues } from "@/components/json_helper/extractValues";
import { SliceControl } from "@/components/json_helper/sliceControl";
import { ArrayMaxLenControl } from "@/components/json_helper/arrayMaxLenControl";
import { JH } from "@/components/json_helper/theme";

const LazyReactJsonView = lazy(() => import("react-json-view-custom"));

const PAGE_MAX_WIDTH = 1200;
/** PC: shared initial size for Source JSON & Extracted Preview panes */
const VIEWER_PANE_HEIGHT_PC = 300;
const VIEWER_PANE_MIN_HEIGHT_PC = 240;
const VIEWER_BODY_HEIGHT_PC = 200;
/** Mobile: same initial height for both stacked panes */
const VIEWER_PANE_HEIGHT_MOBILE = 260;

function useDebouncedCallback<T extends (...args: any[]) => void>(
  cb: T,
  wait = 300
) {
  const timer = useRef<number | null>(null);
  return (...args: Parameters<T>) => {
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => cb(...args), wait);
  };
}

type Props = {
  data: any;
  onToggleCollapsed?: (field: any) => boolean;
  viewerSettings?: Partial<ViewerSettingsValues>;
  wrapperStyle?: React.CSSProperties;
};

export const JsonViewer = ({ data, viewerSettings, wrapperStyle, ...otherProps }: Props) => {
  if (Platform.OS === "web") {
    return (
      <Suspense fallback={<div style={webStyles.loading}>Loading JSON...</div>}>
        <div style={{ ...webStyles.viewerWrapper, ...wrapperStyle }}>
          <LazyReactJsonView
            src={data}
            collapsed={2}
            {...(viewerSettings || {})}
            {...otherProps}
          />
        </div>
      </Suspense>
    );
  }
  return null;
};

function PaneHeader({
  label,
  hint,
  isSmall,
  onFullscreen,
}: {
  label: string;
  hint?: string;
  isSmall: boolean;
  onFullscreen?: () => void;
}) {
  return (
    <View style={styles.paneHeader}>
      <View style={styles.paneHeaderMain}>
        <Text style={[styles.paneTitle, isSmall && styles.paneTitleSmall]}>{label}</Text>
        {hint ? (
          <Text style={[styles.paneHint, isSmall && styles.paneHintSmall]}>{hint}</Text>
        ) : null}
      </View>
      {Platform.OS === "web" && onFullscreen ? (
        <TouchableOpacity
          onPress={onFullscreen}
          style={[styles.fullscreenBtn, isSmall && styles.fullscreenBtnSmall]}
          accessibilityLabel={`Fullscreen ${label}`}
        >
          <Text style={[styles.fullscreenBtnText, isSmall && styles.fullscreenBtnTextSmall]}>
            ⛶
          </Text>
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

type FullscreenPane = "source" | "preview" | null;

export default function JsonHelper() {
  const { width } = useWindowDimensions();
  const isSmallScreen = width < 768;

  const exampleRawJson =
    '{"firstName":"John","lastName":"Doe","age":30,"isStudent":false,"courses":[{"title":"History 101","credits":3},{"title":"Math 202","credits":4}],"address":{"street":"123 Main St","city":"Anytown","zipCode":"12345"}}';

  const [raw, setRaw] = useState(
    JSON.stringify(JSON.parse(exampleRawJson), null, 4)
  );
  const [jsonData, setJsonData] = useState<any>(JSON.parse(exampleRawJson));
  const [error, setError] = useState("");
  const [firstExtractContent, setFirstExtractContent] = useState<any>({});
  const [secondExtractContent, setSecondExtractContent] = useState<any>({});

  const [availableKeys, setAvailableKeys] = useState<string[]>([]);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  const [viewerSettings, setViewerSettings] = useState<Partial<ViewerSettingsValues>>(DEFAULT_SETTINGS);
  const [fullscreenPane, setFullscreenPane] = useState<FullscreenPane>(null);
  const [transformExpanded, setTransformExpanded] = useState(true);

  useEffect(() => {
    if (Platform.OS !== "web" || !fullscreenPane) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreenPane(null);
    };

    const html = document.documentElement;
    const body = document.body;
    const scrollY = window.scrollY;
    const prev = {
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      htmlOverflow: html.style.overflow,
    };

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";

    window.addEventListener("keydown", onKeyDown);

    const blockBackgroundWheel = (e: WheelEvent) => {
      const panel = document.getElementById("json-helper-fullscreen-panel");
      if (panel?.contains(e.target as Node)) return;
      e.preventDefault();
    };
    window.addEventListener("wheel", blockBackgroundWheel, { passive: false });

    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("wheel", blockBackgroundWheel);
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.width = prev.bodyWidth;
      window.scrollTo(0, scrollY);
    };
  }, [fullscreenPane]);

  const toggleKey = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const getCustomJsonArray = useCallback(
    (arrOfObjects: Record<string, any>[], selectedKeys: string[]) => {
      if (!Array.isArray(arrOfObjects)) return null;
      if (!selectedKeys || selectedKeys.length === 0) {
        return arrOfObjects.map((o) => ({ ...o }));
      }
      return arrOfObjects.map((obj) => {
        const out: Record<string, any> = {};
        for (const key of selectedKeys) {
          if (key in obj) out[key] = obj[key];
        }
        return out;
      });
    },
    []
  );

  const checkIsArrayOfObjects = (obj: any) => {
    return (
      Array.isArray(obj) &&
      obj.length > 0 &&
      typeof obj[0] === "object" &&
      obj[0] !== null
    );
  };

  const debouncedHandleChange = useDebouncedCallback((text: string) => {
    try {
      const obj = JSON.parse(text);
      setJsonData(obj);
      setError("");
    } catch (e: any) {
      setJsonData(null);
      setError("Invalid JSON: " + (e.message || "parse error"));
    }
  }, 350);

  const handleChange = (text: string) => {
    setRaw(text);
    debouncedHandleChange(text);
  };

  const handleClickContent = (src: any) => {
    // ⚠️ Important:
    // We intentionally delay the parent's setState with setTimeout(…, 0).
    //
    // Why?
    // - JsonViewer itself uses setState internally to toggle expand/collapse.
    // - If we update the parent's state (clickedContent) immediately inside
    //   onToggleCollapsed, React may re-render the parent before JsonViewer
    //   finishes its own state update.
    // - This race condition can "interrupt" or overwrite JsonViewer's default
    //   expand/collapse behavior.
    //
    // Solution:
    // - Use setTimeout(…, 0) to schedule our state update for the next event loop.
    // - This ensures JsonViewer completes its internal setState first, then the
    //   parent re-render happens safely afterwards.

    setTimeout(() => {
      try {
        const cloned =
          typeof structuredClone === "function"
            ? structuredClone(src)
            : JSON.parse(JSON.stringify(src));

        const checkIsObjects =
          !Array.isArray(cloned) && typeof cloned === "object";

        if (checkIsArrayOfObjects(cloned) || checkIsObjects) {
          const sampleObj = checkIsObjects ? cloned : cloned[0];

          const keys = Object.keys(sampleObj || {});
          const defaultSelection = keys.slice(0, 3);
          setAvailableKeys(keys);
          setSelectedKeys(defaultSelection);

          const arrOfObjs = getCustomJsonArray(
            checkIsObjects ? [cloned] : cloned,
            keys
          );

          setFirstExtractContent(JSON.parse(JSON.stringify(arrOfObjs)));
        } else {
          setFirstExtractContent(cloned);
          setAvailableKeys([]);
          setSelectedKeys([]);
        }
      } catch (e) {
        console.error("clone clicked node failed", e);
        setFirstExtractContent(null);
      }
    }, 0);
  };

  useEffect(() => {
    try {
      const arr = getCustomJsonArray(firstExtractContent, selectedKeys);
      setSecondExtractContent(arr);
    } catch (e) {
      console.error("build second extract failed", e);
      setSecondExtractContent(null);
    }
  }, [firstExtractContent, selectedKeys, getCustomJsonArray]);

  const commonStyleSheet =
    Platform.OS === "web" ? GlobalWebStyles : GlobalStyles;

  const extractData = secondExtractContent
    ? secondExtractContent
    : firstExtractContent;

  const pageBg = { backgroundColor: JH.colors.page };
  const containerStyle = isSmallScreen
    ? [commonStyleSheet.container, pageBg, { padding: 12 }]
    : [commonStyleSheet.container, pageBg, styles.pageContainer];

  const fullscreenModal =
    Platform.OS === "web" && fullscreenPane ? (
      <div
        style={divStyles.fullscreenOverlay}
        onClick={() => setFullscreenPane(null)}
        onWheel={(e) => {
          if (e.target === e.currentTarget) e.preventDefault();
        }}
      >
        <div
          id="json-helper-fullscreen-panel"
          style={divStyles.fullscreenPanel}
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true"
          aria-label={
            fullscreenPane === "source"
              ? "Source JSON fullscreen"
              : "Extracted Preview fullscreen"
          }
        >
          <View style={styles.fullscreenHeader}>
            <Text style={[styles.paneTitle, isSmallScreen && styles.paneTitleSmall]}>
              {fullscreenPane === "source" ? "Source JSON" : "Extracted Preview"}
            </Text>
            <TouchableOpacity
              onPress={() => setFullscreenPane(null)}
              style={styles.fullscreenExitBtn}
            >
              <Text style={styles.fullscreenExitText}>Exit ✕</Text>
            </TouchableOpacity>
          </View>
          <div style={divStyles.fullscreenBody}>
            {fullscreenPane === "source" ? (
              <JsonViewer
                data={jsonData}
                viewerSettings={viewerSettings}
                onToggleCollapsed={(props) => {
                  try {
                    handleClickContent(props.src);
                  } catch (e) {
                    console.error("handleClickContent error", e);
                  }
                  return true;
                }}
                wrapperStyle={webStyles.fullscreenViewerWrapper}
              />
            ) : (
              <JsonViewer
                data={extractData}
                viewerSettings={viewerSettings}
                wrapperStyle={webStyles.fullscreenViewerWrapper}
              />
            )}
          </div>
          <Text style={styles.fullscreenHint}>Press Esc to exit</Text>
        </div>
      </div>
    ) : null;

  return (
    <>
    <ScrollView
      style={containerStyle}
      contentContainerStyle={styles.scrollContent}
      scrollEnabled={!fullscreenPane}
    >
      <View style={[styles.pageInner, !isSmallScreen && styles.pageInnerDesktop]}>
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, isSmallScreen && styles.pageTitleSmall]}>
            JSON Helper
          </Text>
          <Text style={[styles.pageSubtitle, isSmallScreen && styles.pageSubtitleSmall]}>
            Paste, explore, and transform JSON — click any node in the tree to extract and process it.
          </Text>
        </View>

        <View style={[styles.sectionCard, isSmallScreen && styles.sectionCardSmall]}>
          <Text style={[styles.sectionLabel, isSmallScreen && styles.sectionLabelSmall]}>
            INPUT
          </Text>
          <TextInput
            style={[styles.input, isSmallScreen && styles.inputSmall]}
            placeholder="Paste JSON here…"
            placeholderTextColor={JH.colors.placeholder}
            value={raw}
            onChangeText={handleChange}
            multiline
          />
        </View>

        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionHeading, isSmallScreen && styles.sectionHeadingSmall]}>
            Formatted Result
          </Text>
          <ViewerSettings onChange={setViewerSettings} />

          <div style={isSmallScreen ? divStyles.workbenchSmall : divStyles.workbench}>
            <div style={isSmallScreen ? divStyles.viewerRowSmall : divStyles.viewerRow}>
              {error ? (
                <div style={divStyles.errorText}>{error}</div>
              ) : (
                <div style={isSmallScreen ? divStyles.viewerPaneSmall : divStyles.viewerPane}>
                  <PaneHeader
                    label="Source JSON"
                    hint="Click a node to extract"
                    isSmall={isSmallScreen}
                    onFullscreen={() => setFullscreenPane("source")}
                  />
                  <div style={isSmallScreen ? divStyles.viewerBodySmall : divStyles.viewerBody}>
                    <JsonViewer
                      data={jsonData}
                      viewerSettings={viewerSettings}
                      onToggleCollapsed={(props) => {
                        try {
                          handleClickContent(props.src);
                        } catch (e) {
                          console.error("handleClickContent error", e);
                        }
                        return true;
                      }}
                    />
                  </div>
                </div>
              )}

              {!error && (
                <div style={isSmallScreen ? divStyles.viewerPaneSmall : divStyles.viewerPane}>
                  <PaneHeader
                    label="Extracted Preview"
                    isSmall={isSmallScreen}
                    onFullscreen={() => setFullscreenPane("preview")}
                  />
                  <div style={isSmallScreen ? divStyles.viewerBodySmall : divStyles.viewerBody}>
                    <JsonViewer
                      data={extractData}
                      viewerSettings={viewerSettings}
                      wrapperStyle={{ maxHeight: "none", height: "100%" }}
                    />
                  </div>
                </div>
              )}
            </div>

            <div
              style={
                isSmallScreen
                  ? divStyles.toolsPanelSmall
                  : divStyles.toolsPanel
              }
            >
              <TouchableOpacity
                onPress={() => setTransformExpanded((v) => !v)}
                style={styles.transformToggle}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.transformToggleText,
                    isSmallScreen && styles.transformToggleTextSmall,
                  ]}
                >
                  {transformExpanded ? "▾" : "▸"} Transform
                </Text>
              </TouchableOpacity>

              {transformExpanded ? (
                <div
                  style={
                    isSmallScreen
                      ? divStyles.toolsPanelBodySmall
                      : divStyles.toolsPanelBody
                  }
                >
                  <View style={[styles.keysBlock, isSmallScreen && styles.keysBlockSmall]}>
                    <Text style={[styles.blockTitle, isSmallScreen && styles.blockTitleSmall]}>
                      Choose Keys
                    </Text>

                    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: isSmallScreen ? 8 : 10 }}>
                      {availableKeys.map((key) => {
                        const isSelected = selectedKeys.includes(key);
                        return (
                          <TouchableOpacity
                            key={key}
                            onPress={() => toggleKey(key)}
                            style={[
                              styles.keyPill,
                              isSmallScreen && styles.keyPillSmall,
                              isSelected && styles.keyPillSelected,
                            ]}
                          >
                            <Text
                              style={[
                                styles.keyPillText,
                                isSmallScreen && styles.keyPillTextSmall,
                                isSelected && styles.keyPillTextSelected,
                              ]}
                            >
                              {key}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {selectedKeys.length > 0 && (
                      <Text style={[styles.selectedHint, isSmallScreen && styles.selectedHintSmall]}>
                        Selected: {selectedKeys.join(", ")}
                      </Text>
                    )}
                  </View>

                  <div style={isSmallScreen ? divStyles.toolsGridSmall : divStyles.toolsGrid}>
                    <OrderControl
                      availableKeys={availableKeys}
                      data={extractData}
                      onOrdered={(newData) => setSecondExtractContent(newData)}
                    />
                    <SliceControl
                      data={extractData}
                      onSliced={(newData) => setSecondExtractContent(newData)}
                    />
                    <ArrayMaxLenControl
                      data={extractData}
                      onTruncated={(newData) => setSecondExtractContent(newData)}
                    />
                    <SumControl
                      availableKeys={availableKeys}
                      data={extractData}
                    />
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={[styles.sectionHeading, isSmallScreen && styles.sectionHeadingSmall]}>
            Extract Values
          </Text>
          <ExtractValues />
        </View>
      </View>
    </ScrollView>
    {fullscreenModal}
    </>
  );
}

const webBorder = Platform.OS === "web" ? ({ borderStyle: "solid" } as const) : {};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
  },
  pageContainer: {
    paddingHorizontal: 32,
    paddingTop: 28,
    paddingBottom: 48,
  },
  pageInner: {
    width: "100%",
  },
  pageInnerDesktop: {
    maxWidth: PAGE_MAX_WIDTH,
    alignSelf: "center",
  },
  pageHeader: {
    marginBottom: 24,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: JH.colors.text,
    letterSpacing: -0.5,
    marginBottom: 6,
  },
  pageTitleSmall: {
    fontSize: 22,
    marginBottom: 4,
  },
  pageSubtitle: {
    fontSize: 14,
    lineHeight: 21,
    color: JH.colors.textMuted,
    maxWidth: 560,
  },
  pageSubtitleSmall: {
    fontSize: 13,
    lineHeight: 19,
  },
  sectionBlock: {
    marginTop: 8,
  },
  sectionHeading: {
    fontSize: 17,
    fontWeight: "600",
    color: JH.colors.text,
    letterSpacing: -0.3,
    marginBottom: 12,
    marginTop: 28,
  },
  sectionHeadingSmall: {
    fontSize: 16,
    marginTop: 20,
    marginBottom: 10,
  },
  sectionCard: {
    backgroundColor: JH.colors.surface,
    borderRadius: JH.radius.xl,
    borderWidth: 1,
    borderColor: JH.colors.border,
    padding: 20,
    ...webBorder,
  },
  sectionCardSmall: {
    padding: 14,
    borderRadius: JH.radius.lg,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: JH.colors.textMuted,
    letterSpacing: 0.7,
    marginBottom: 10,
  },
  sectionLabelSmall: {
    fontSize: 10,
    marginBottom: 8,
  },
  paneHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: JH.colors.border,
  },
  paneHeaderMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 12,
    minWidth: 0,
  },
  paneTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: JH.colors.text,
  },
  paneTitleSmall: {
    fontSize: 13,
  },
  paneHint: {
    fontSize: 12,
    color: JH.colors.textMuted,
    fontWeight: "500",
  },
  paneHintSmall: {
    fontSize: 11,
  },
  fullscreenBtn: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: JH.radius.md,
    backgroundColor: JH.colors.surfaceInset,
    borderWidth: 1,
    borderColor: JH.colors.border,
    ...webBorder,
  },
  fullscreenBtnSmall: {
    paddingVertical: 5,
    paddingHorizontal: 8,
  },
  fullscreenBtnText: {
    fontSize: 15,
    color: JH.colors.textSecondary,
    lineHeight: 18,
  },
  fullscreenBtnTextSmall: {
    fontSize: 14,
  },
  fullscreenHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: JH.colors.border,
  },
  fullscreenExitBtn: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: JH.radius.lg,
    backgroundColor: JH.colors.surfaceInset,
    borderWidth: 1,
    borderColor: JH.colors.border,
    ...webBorder,
  },
  fullscreenExitText: {
    fontSize: 13,
    fontWeight: "600",
    color: JH.colors.textSecondary,
  },
  fullscreenHint: {
    marginTop: 10,
    fontSize: 11,
    color: JH.colors.textMuted,
    textAlign: "center",
  },
  keysBlock: {
    backgroundColor: JH.colors.surfaceMuted,
    borderRadius: JH.radius.lg,
    borderWidth: 1,
    borderColor: JH.colors.border,
    padding: 14,
    ...webBorder,
  },
  keysBlockSmall: {
    padding: 12,
  },
  transformToggle: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 2,
    marginBottom: 0,
  },
  transformToggleText: {
    fontSize: 15,
    fontWeight: "600",
    color: JH.colors.text,
    letterSpacing: -0.2,
  },
  transformToggleTextSmall: {
    fontSize: 14,
  },
  blockTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: JH.colors.text,
    marginBottom: 10,
  },
  blockTitleSmall: {
    fontSize: 13,
    marginBottom: 8,
  },
  keyPill: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: JH.radius.lg,
    backgroundColor: JH.colors.surface,
    borderWidth: 1,
    borderColor: JH.colors.border,
    ...webBorder,
  },
  keyPillSmall: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  keyPillSelected: {
    backgroundColor: JH.colors.primary,
    borderColor: JH.colors.primary,
  },
  keyPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: JH.colors.textSecondary,
  },
  keyPillTextSmall: {
    fontSize: 12,
  },
  keyPillTextSelected: {
    color: "#fff",
  },
  selectedHint: {
    fontSize: 12,
    color: JH.colors.textMuted,
    marginTop: 10,
    fontWeight: "500",
  },
  selectedHintSmall: {
    fontSize: 11,
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: JH.colors.border,
    padding: 14,
    borderRadius: JH.radius.lg,
    minHeight: 140,
    fontSize: 13,
    fontFamily: Platform.OS === "web" ? "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace" : undefined,
    backgroundColor: JH.colors.surfaceMuted,
    color: JH.colors.text,
    textAlignVertical: "top",
    overflow: "scroll",
    boxSizing: "border-box" as const,
    ...webBorder,
    ...((Platform.OS === "web" ? { resize: "vertical" } : {}) as any),
  },
  inputSmall: {
    padding: 12,
    minHeight: 100,
    fontSize: 12,
    borderRadius: JH.radius.md,
  },
});

const divStyles = {
  workbench: {
    display: "flex",
    flexDirection: "column",
    gap: 16,
    marginTop: 4,
  } as React.CSSProperties,
  workbenchSmall: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    marginTop: 4,
  } as React.CSSProperties,
  viewerRow: {
    display: "flex",
    flexDirection: "row",
    gap: 16,
    alignItems: "flex-start",
  } as React.CSSProperties,
  viewerRowSmall: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
  } as React.CSSProperties,
  viewerPane: {
    flex: "1 1 45%",
    width: "50%",
    minWidth: 280,
    height: VIEWER_PANE_HEIGHT_PC,
    minHeight: VIEWER_PANE_MIN_HEIGHT_PC,
    display: "flex",
    flexDirection: "column",
    backgroundColor: JH.colors.surface,
    borderRadius: JH.radius.xl,
    border: `1px solid ${JH.colors.border}`,
    padding: 16,
    overflow: "auto",
    boxSizing: "border-box",
    resize: "both",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06)",
  } as React.CSSProperties,
  viewerPaneSmall: {
    width: "100%",
    height: VIEWER_PANE_HEIGHT_MOBILE,
    minHeight: VIEWER_PANE_HEIGHT_MOBILE,
    display: "flex",
    flexDirection: "column",
    backgroundColor: JH.colors.surface,
    borderRadius: JH.radius.lg,
    border: `1px solid ${JH.colors.border}`,
    padding: 12,
    overflow: "auto",
    boxSizing: "border-box",
  } as React.CSSProperties,
  viewerBody: {
    flex: 1,
    minHeight: VIEWER_BODY_HEIGHT_PC,
    backgroundColor: JH.colors.surfaceMuted,
    borderRadius: JH.radius.lg,
    border: `1px solid ${JH.colors.border}`,
    overflow: "auto",
    boxSizing: "border-box",
  } as React.CSSProperties,
  viewerBodySmall: {
    flex: 1,
    minHeight: 180,
    backgroundColor: JH.colors.surfaceMuted,
    borderRadius: JH.radius.lg,
    border: `1px solid ${JH.colors.border}`,
    overflow: "auto",
    boxSizing: "border-box",
    resize: "vertical",
  } as React.CSSProperties,
  toolsPanel: {
    backgroundColor: JH.colors.surface,
    borderRadius: JH.radius.xl,
    border: `1px solid ${JH.colors.border}`,
    padding: "14px 16px",
    boxSizing: "border-box",
    boxShadow: "0 1px 3px rgba(15, 23, 42, 0.06)",
  } as React.CSSProperties,
  toolsPanelSmall: {
    backgroundColor: JH.colors.surface,
    borderRadius: JH.radius.lg,
    border: `1px solid ${JH.colors.border}`,
    padding: "12px 14px",
    boxSizing: "border-box",
  } as React.CSSProperties,
  toolsPanelBody: {
    display: "flex",
    flexDirection: "column",
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTop: `1px solid ${JH.colors.border}`,
  } as React.CSSProperties,
  toolsPanelBodySmall: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
    marginTop: 10,
    paddingTop: 10,
    borderTop: `1px solid ${JH.colors.border}`,
  } as React.CSSProperties,
  toolsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: 12,
    alignItems: "start",
  } as React.CSSProperties,
  toolsGridSmall: {
    display: "flex",
    flexDirection: "column",
    gap: 10,
  } as React.CSSProperties,
  errorText: {
    flex: 1,
    color: JH.colors.danger,
    fontSize: 14,
    padding: 16,
    backgroundColor: JH.colors.dangerBg,
    borderRadius: JH.radius.lg,
    border: `1px solid ${JH.colors.dangerBorder}`,
    fontWeight: 500,
    boxSizing: "border-box",
  } as React.CSSProperties,
  fullscreenOverlay: {
    position: "fixed",
    inset: 0,
    zIndex: 10000,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    boxSizing: "border-box",
    overflow: "hidden",
    overscrollBehavior: "none",
  } as React.CSSProperties,
  fullscreenPanel: {
    width: "min(1200px, 100%)",
    height: "min(88vh, 900px)",
    maxHeight: "88vh",
    display: "flex",
    flexDirection: "column",
    backgroundColor: JH.colors.surface,
    borderRadius: JH.radius.xl,
    border: `1px solid ${JH.colors.border}`,
    padding: 20,
    boxSizing: "border-box",
    boxShadow: "0 24px 48px rgba(15, 23, 42, 0.18)",
    overflow: "hidden",
  } as React.CSSProperties,
  fullscreenBody: {
    flex: 1,
    minHeight: 0,
    backgroundColor: JH.colors.surfaceMuted,
    borderRadius: JH.radius.lg,
    border: `1px solid ${JH.colors.border}`,
    overflow: "auto",
    overscrollBehavior: "contain",
    boxSizing: "border-box",
  } as React.CSSProperties,
};

const webStyles = {
  loading: {
    padding: 16,
    color: JH.colors.textMuted,
    fontSize: 13,
  } as React.CSSProperties,
  viewerWrapper: {
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
    fontSize: 13,
    lineHeight: 1.6,
    padding: "12px 14px",
    height: "100%",
    overflow: "auto",
    color: JH.colors.textSecondary,
  } as React.CSSProperties,
  fullscreenViewerWrapper: {
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace",
    fontSize: 13,
    lineHeight: 1.6,
    padding: "12px 14px",
    minHeight: "100%",
    overflow: "visible",
    maxHeight: "none",
    color: JH.colors.textSecondary,
  } as React.CSSProperties,
};
