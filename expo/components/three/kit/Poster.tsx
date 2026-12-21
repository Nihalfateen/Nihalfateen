import { Image, StyleSheet, Text, View } from "react-native";

import type { Scene3DProps } from "./types";

type PosterProps = Pick<Scene3DProps, "background" | "look" | "poster" | "label" | "style" | "children"> & {
  /** Shown when the app ships no poster; without it the fill shows alone. */
  notice?: { title: string; detail: string };
};

/** Where the scene can't build: the app's poster if it ships one, else the caller's notice or a plain fill, with the app's HUD on top. */
export function Poster({ background, look, poster, label, style, children, notice }: PosterProps) {
  const ground = look ? look.horizon : background && background !== "transparent" ? background : "#1c1c1e";
  return (
    <View style={[styles.fill, { backgroundColor: ground }, style]}>
      {poster ? (
        // The image fills a positioned box: on the web an absolutely placed image keeps its own pixel size.
        <View style={StyleSheet.absoluteFill}>
          <Image
            source={poster}
            style={styles.image}
            resizeMode="cover"
            accessible={label != null}
            accessibilityLabel={label}
          />
        </View>
      ) : notice ? (
        <View style={styles.notice} accessible accessibilityRole="text">
          <Text style={styles.title}>{notice.title}</Text>
          <Text style={styles.secondary}>{notice.detail}</Text>
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, overflow: "hidden" },
  image: { width: "100%", height: "100%" },
  notice: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: "center",
    justifyContent: "center",
    padding: 32,
  },
  title: { textAlign: "center", fontSize: 17, fontWeight: "600", color: "#ffffff" },
  secondary: { marginTop: 4, textAlign: "center", fontSize: 15, color: "rgba(255,255,255,0.6)" },
});
