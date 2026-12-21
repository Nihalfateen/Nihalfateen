import { Text, View } from "react-native";

import { blockFor } from "@/lib/blocks";

/** One face of a project's toy block: its colour and letter, on a shaded underside so it reads as a block. */
export function BlockFace({ id, size }: { id: string; size: number }) {
  const block = blockFor(id);
  const corner = Math.round(size * 0.2);
  const lip = Math.max(3, Math.round(size * 0.07));
  return (
    <View
      accessible={false}
      style={{ width: size, height: size + lip, borderRadius: corner, backgroundColor: block.shade }}
    >
      <View
        style={{
          width: size,
          height: size,
          borderRadius: corner,
          backgroundColor: block.color,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          className="font-display"
          style={{ fontSize: size * 0.56, lineHeight: size * 0.7, color: block.ink }}
          allowFontScaling={false}
        >
          {block.letter}
        </Text>
      </View>
    </View>
  );
}
