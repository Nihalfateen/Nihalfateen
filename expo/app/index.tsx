import { LinearGradient } from "expo-linear-gradient";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { Pressable, ScrollView, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BlockFace } from "@/components/BlockFace";
import { BlockPile } from "@/components/BlockPile";
import { Chips } from "@/components/Chips";
import { GlassButton } from "@/components/ui/GlassButton";
import { readable } from "@/lib/layout";
import { certificates, education, experience, languages, person, projects, skills } from "@/lib/profile";
import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";

const links = [
  { label: "LinkedIn", url: person.linkedin },
  { label: "GitHub", url: person.github },
] as const;

function SectionTitle({ children }: { children: string }) {
  return (
    <Text accessibilityRole="header" className="mb-item mt-pause font-display text-[22px] leading-[28px] text-foreground">
      {children}
    </Text>
  );
}

export default function BlocksScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colors = useThemeColors();
  const { width } = useWindowDimensions();
  const sceneHeight = Math.min(Math.max(width, 360), 480) + insets.top;
  const open = (id: string) => router.push({ pathname: "/project/[id]", params: { id } });

  return (
    <View className="flex-1 bg-background">
      <StatusBar style="auto" />
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + 50 + 48 }}>
        <View style={{ height: sceneHeight }}>
          <BlockPile onPick={open}>
            <View pointerEvents="none" className="px-margin" style={[readable, { paddingTop: insets.top + 16 }]}>
              <Text className="font-display text-[40px] leading-[46px] text-foreground" accessibilityRole="header">
                {person.name}
              </Text>
              <Text className="mt-inline text-[17px] leading-[22px] text-foreground">{person.role}</Text>
              <Text className="text-[15px] leading-[20px] text-muted-foreground">{person.focus}</Text>
            </View>
            <LinearGradient
              pointerEvents="none"
              colors={[`${colors.background}00`, colors.background]}
              style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 72 }}
            />
          </BlockPile>
        </View>

        <View className="px-margin" style={readable}>
          <Text className="text-[15px] leading-[20px] text-muted-foreground">
            Each block is a project. Tap one to pick it up.
          </Text>

          <View className="mt-item">
            {projects.map((project, i) => (
              <Pressable
                key={project.id}
                accessibilityRole="button"
                accessibilityLabel={`${project.name}, ${project.kind}`}
                onPress={() => open(project.id)}
                className="min-h-[72px] flex-row items-center gap-item active:opacity-60"
              >
                <BlockFace id={project.id} size={48} />
                <View className="min-h-[72px] flex-1 flex-row items-center gap-stack">
                  <View className="flex-1 py-item">
                    <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{project.name}</Text>
                    <Text className="text-[15px] leading-[20px] text-muted-foreground">{project.kind}</Text>
                  </View>
                  <SymbolView {...symbolProps("chevron.right")} size={16} tintColor={colors.mutedForeground} />
                  {i < projects.length - 1 ? (
                    <View className="absolute bottom-0 left-0 right-0 h-hairline bg-border" />
                  ) : null}
                </View>
              </Pressable>
            ))}
          </View>

          <SectionTitle>About</SectionTitle>
          <Text className="text-[17px] leading-[24px] text-foreground">{person.summary}</Text>
          <Text className="mt-item text-[17px] leading-[24px] text-foreground">{person.openTo}</Text>
          <Text className="mt-item text-[15px] leading-[20px] text-muted-foreground">{person.location}</Text>

          <SectionTitle>Skills</SectionTitle>
          <View className="gap-inset">
            {skills.map((set) => (
              <View key={set.group} className="gap-stack">
                <Text className="text-[15px] leading-[20px] text-muted-foreground">{set.group}</Text>
                <Chips items={set.items} />
              </View>
            ))}
          </View>

          <SectionTitle>Experience</SectionTitle>
          <View className="gap-group">
            {experience.map((job) => (
              <View key={job.company}>
                <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{job.role}</Text>
                <Text className="text-[15px] leading-[20px] text-muted-foreground">
                  {job.company}, {job.place}
                </Text>
                {job.period ? (
                  <Text className="text-[15px] leading-[20px] text-muted-foreground">{job.period}</Text>
                ) : null}
                {job.points.map((point) => (
                  <Text key={point} className="mt-stack text-[17px] leading-[24px] text-foreground">
                    {point}
                  </Text>
                ))}
              </View>
            ))}
          </View>

          <SectionTitle>Education</SectionTitle>
          <View className="gap-inset">
            {education.map((item) => (
              <View key={item.degree}>
                <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{item.degree}</Text>
                <Text className="text-[15px] leading-[20px] text-muted-foreground">
                  {item.school}, {item.period}
                </Text>
                {item.note ? (
                  <Text className="text-[15px] leading-[20px] text-muted-foreground">{item.note}</Text>
                ) : null}
              </View>
            ))}
          </View>

          <SectionTitle>Certificates</SectionTitle>
          <View className="gap-stack">
            {certificates.map((item) => (
              <Text key={item} className="text-[17px] leading-[24px] text-foreground">
                {item}
              </Text>
            ))}
          </View>

          <SectionTitle>Languages</SectionTitle>
          <View>
            {languages.map((item, i) => (
              <View key={item.name} className="min-h-[44px] flex-row items-center">
                <Text className="flex-1 text-[17px] leading-[22px] text-foreground">{item.name}</Text>
                <Text className="text-[17px] leading-[22px] text-muted-foreground">{item.level}</Text>
                {i < languages.length - 1 ? (
                  <View className="absolute bottom-0 left-0 right-0 h-hairline bg-border" />
                ) : null}
              </View>
            ))}
          </View>

          <SectionTitle>Say hello</SectionTitle>
          <Text selectable className="text-[17px] leading-[24px] text-foreground">
            {person.email}
          </Text>
          <View className="mt-stack">
            {links.map((link, i) => (
              <Pressable
                key={link.label}
                accessibilityRole="link"
                onPress={() => Linking.openURL(link.url)}
                className="min-h-[52px] flex-row items-center gap-stack active:opacity-60"
              >
                <Text className="flex-1 text-[17px] leading-[22px] text-foreground">{link.label}</Text>
                <SymbolView {...symbolProps("arrow.up.right", { android: "arrow_outward" })} size={16} tintColor={colors.mutedForeground} />
                {i < links.length - 1 ? (
                  <View className="absolute bottom-0 left-0 right-0 h-hairline bg-border" />
                ) : null}
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>

      <LinearGradient
        pointerEvents="none"
        colors={[`${colors.background}00`, colors.background]}
        locations={[0, 0.55]}
        style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: insets.bottom + 50 + 48 }}
      />
      <View
        className="absolute left-0 right-0 px-margin"
        style={{ bottom: insets.bottom + 12 }}
        pointerEvents="box-none"
      >
        <View style={readable}>
          <GlassButton
            label="Email Nihal"
            prominent
            fullWidth
            onPress={() => Linking.openURL(`mailto:${person.email}`)}
          />
        </View>
      </View>
    </View>
  );
}
