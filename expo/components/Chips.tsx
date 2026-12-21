import { Text, View } from "react-native";

/** A wrapping row of plain labels: tools, methods, skills. Not pressable. */
export function Chips({ items }: { items: readonly string[] }) {
  return (
    <View className="flex-row flex-wrap gap-stack">
      {items.map((item) => (
        <View key={item} className="rounded-control bg-secondary px-item py-stack">
          <Text className="text-[15px] leading-[20px] text-foreground">{item}</Text>
        </View>
      ))}
    </View>
  );
}
