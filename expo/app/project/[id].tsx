import { useLocalSearchParams, useRouter } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BlockFace } from "@/components/BlockFace";
import { Chips } from "@/components/Chips";
import { nextProjectId } from "@/lib/blocks";
import { readable } from "@/lib/layout";
import { projects } from "@/lib/profile";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

export default function ProjectScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const project = projects.find((p) => p.id === id);

  if (!project) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-margin">
        <Text className="text-center text-[17px] leading-[24px] text-foreground">That block isn't in the pile.</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace("/")}
          className="min-h-[44px] items-center justify-center rounded-control bg-secondary px-inset active:opacity-60"
        >
          <Text className="text-[17px] font-semibold text-foreground">Back to the blocks</Text>
        </Pressable>
      </View>
    );
  }

  const next = projects.find((p) => p.id === nextProjectId(project.id)) ?? projects[0];

  return (
    <ScrollView
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingBottom: insets.bottom + 32 }}
    >
      <View className="px-margin pt-inset" style={readable}>
        <BlockFace id={project.id} size={120} />
        <Text accessibilityRole="header" className="mt-inset font-display text-[34px] leading-[40px] text-foreground">
          {project.name}
        </Text>
        <Text className="mt-inline text-[17px] leading-[22px] text-muted-foreground">{project.kind}</Text>

        <View className="mt-group gap-inset">
          {project.points.map((point) => (
            <Text key={point} className="text-[17px] leading-[24px] text-foreground">
              {point}
            </Text>
          ))}
        </View>

        <Text className="mb-stack mt-group text-[15px] leading-[20px] text-muted-foreground">Built with</Text>
        <Chips items={project.stack} />
        <Text className="mb-stack mt-inset text-[15px] leading-[20px] text-muted-foreground">Methods</Text>
        <Chips items={project.methods} />

        <Text className="mb-stack mt-pause text-[15px] leading-[20px] text-muted-foreground">Next block</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Next block: ${next.name}`}
          onPress={() => router.replace({ pathname: "/project/[id]", params: { id: next.id } })}
          className="min-h-[72px] flex-row items-center gap-item active:opacity-60"
        >
          <BlockFace id={next.id} size={48} />
          <View className="flex-1">
            <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{next.name}</Text>
            <Text className="text-[15px] leading-[20px] text-muted-foreground">{next.kind}</Text>
          </View>
          <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={colors.mutedForeground} />
        </Pressable>
      </View>
    </ScrollView>
  );
}
