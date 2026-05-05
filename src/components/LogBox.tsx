import React, { useRef, useEffect, memo } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import type { LogEntry, LogLevel } from "../types/vaquita";

interface Props {
  entries: LogEntry[];
}

const LEVEL_COLOR: Record<LogLevel, string> = {
  info:    "#374151",
  success: "#166534",
  error:   "#991B1B",
  warning: "#92400E",
};

const LogRow = memo(({ entry }: { entry: LogEntry }) => (
  <View style={styles.row}>
    <Text style={styles.time}>{entry.timestamp}</Text>
    <Text style={[styles.message, { color: LEVEL_COLOR[entry.level] }]}>
      {entry.message}
    </Text>
  </View>
));

LogRow.displayName = "LogRow";

export const LogBox = memo(({ entries }: Props) => {
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [entries.length]);

  return (
    <View style={styles.container}>
      <ScrollView
        ref={scrollRef}
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        nestedScrollEnabled
      >
        {entries.length === 0 ? (
          <Text style={styles.empty}>— esperando pagos —</Text>
        ) : (
          entries.map((e) => <LogRow key={e.id} entry={e} />)
        )}
      </ScrollView>
    </View>
  );
});

LogBox.displayName = "LogBox";

const styles = StyleSheet.create({
  container: {
    backgroundColor: "#F3F4F6",
    borderRadius: 10,
    borderWidth: 0.5,
    borderColor: "#E5E7EB",
    overflow: "hidden",
  },
  scroll: {
    maxHeight: 150,
    padding: 10,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    paddingVertical: 3,
    borderBottomWidth: 0.5,
    borderBottomColor: "#E5E7EB",
  },
  time: {
    fontSize: 10,
    color: "#9CA3AF",
    fontVariant: ["tabular-nums"],
  },
  message: {
    fontSize: 11,
    flex: 1,
    flexWrap: "wrap",
  },
  empty: {
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "center",
    paddingVertical: 8,
  },
});