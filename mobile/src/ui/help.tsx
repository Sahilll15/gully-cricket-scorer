import { useState } from "react";
import { Linking, Platform, View } from "react-native";
import Constants from "expo-constants";
import * as Clipboard from "expo-clipboard";
import { ChevronDown, ChevronUp, Lightbulb, Mail, PlayCircle } from "@/ui/icons";
import { startPractice } from "@/lib/demo";
import { PRACTICE_LABEL } from "@shared/practice";
import { FEEDBACK_EMAIL, feedbackMailto, HELP_FAQ } from "@shared/nudges";
import { showIntro } from "./Onboarding";
import { ButtonRow, C, Press, Sheet, Txt, tw } from "./ui";

const version = Constants.expoConfig?.version ?? "unknown";

function Faq({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const I = open ? ChevronUp : ChevronDown;
  return (
    <View style={tw`border-b border-line`}>
      <Press onPress={() => setOpen((v) => !v)} haptic={false} accessibilityLabel={q} accessibilityState={{ expanded: open }}
        style={tw`min-h-12 flex-row items-center gap-3 py-3`}>
        <Txt style={tw`flex-1 text-[15px] font-medium text-fg`}>{q}</Txt>
        <I size={18} color={C.mute} strokeWidth={2} />
      </Press>
      {open && <Txt style={tw`pb-3 text-[14px] leading-6 text-teal`}>{a}</Txt>}
    </View>
  );
}

function Action({ icon: I, label, onPress }: { icon: typeof Mail; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} accessibilityLabel={label} style={tw`min-h-12 flex-row items-center justify-center gap-2.5 rounded-2xl border border-line bg-panel px-4`}>
      <I size={18} color={C.sun} strokeWidth={2} />
      <Txt numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[tw`text-[14px] font-semibold text-fg`, { flexShrink: 1 }]}>{label}</Txt>
    </Press>
  );
}

/** Practice scoring, FAQ, replay the intro and send feedback. Opened from Home. */
export function HelpSheet({ onClose }: { onClose: () => void }) {
  const [noMail, setNoMail] = useState(false);
  const [copied, setCopied] = useState(false);
  const mail = () => {
    Linking.openURL(feedbackMailto(`App version ${version} (${Platform.OS})`)).catch(() => setNoMail(true));
  };
  return (
    <Sheet title="Help" onClose={onClose}>
      <View style={tw`mb-2`}><Action icon={Lightbulb} label={PRACTICE_LABEL} onPress={() => { onClose(); startPractice(); }} /></View>
      <ButtonRow labels={["Replay the intro", "Send feedback"]} icon size={14}>
        <Action icon={PlayCircle} label="Replay the intro" onPress={() => { onClose(); showIntro(); }} />
        <Action icon={Mail} label="Send feedback" onPress={mail} />
      </ButtonRow>
      {noMail && (
        <View style={tw`mt-3 rounded-2xl border border-line bg-key p-3`}>
          <Txt style={tw`text-[13px] leading-5 text-teal`}>No mail app found. Write to <Txt selectable style={tw`font-semibold text-fg`}>{FEEDBACK_EMAIL}</Txt> from any app.</Txt>
          <Press onPress={() => void Clipboard.setStringAsync(FEEDBACK_EMAIL).then(() => setCopied(true))} accessibilityLabel="Copy email address" hitSlop={10} style={tw`mt-2 self-start py-1`}>
            <Txt style={tw`text-[13px] font-semibold text-sun`}>{copied ? "Copied" : "Copy email address"}</Txt>
          </Press>
        </View>
      )}
      <Txt style={[tw`mt-5 mb-1 text-[12px] font-medium text-mute`, { letterSpacing: 0.4 }]}>Questions people ask</Txt>
      <View style={tw`border-t border-line`}>
        {HELP_FAQ.map((f) => <Faq key={f.q} {...f} />)}
      </View>
      <Txt style={tw`mt-4 text-[13px] leading-5 text-mute`}>
        Stuck, found a bug or want a rule added? Email <Txt selectable style={tw`text-teal`}>{FEEDBACK_EMAIL}</Txt>. Version {version}.
      </Txt>
    </Sheet>
  );
}
