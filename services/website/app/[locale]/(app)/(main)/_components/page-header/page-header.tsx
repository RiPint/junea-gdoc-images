"use client";

import { useTranslations } from "next-intl";
import { useSession } from "next-auth/react";
import { useWedding } from "@/hooks/use-wedding";
import { useSetupPopover } from "@/components/setup-popover/setup-popover-provider";
import { AuthControls } from "../auth-controls/auth-controls";

export function PageHeader() {
  const t = useTranslations("common");
  const { data: session } = useSession();
  const { data: wedding } = useWedding();
  const { open: openSetup } = useSetupPopover();

  const userName = wedding?.name || session?.user?.name || "Guest";

  return (
    <div className="relative z-20 flex items-center justify-between">
      <h1
        className="font-heading text-[40px] font-medium leading-[120%] tracking-[-0.03em]"
        style={{ viewTransitionName: "header-greeting" }}
      >
        <span className="text-neutral-400">{t("greeting")},</span>{" "}
        <button
          onClick={openSetup}
          className="text-neutral-700 transition-colors hover:text-neutral-500"
          title="Modifier les informations du mariage"
        >
          {userName}
        </button>
      </h1>

      <div className="flex items-center gap-7">
        <div className="flex items-center gap-3.5">
          <button
            className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100"
            style={{ viewTransitionName: "header-chat" }}
            title="Messages"
          >
            <span className="material-symbols-outlined text-2xl text-neutral-700">
              chat_bubble
            </span>
          </button>

          <div className="relative" style={{ viewTransitionName: "header-notifications" }}>
            <button
              className="flex h-[39px] w-[39px] items-center justify-center rounded-full bg-cream-100"
              title="Notifications"
            >
              <span className="material-symbols-outlined text-2xl text-neutral-700">
                notifications
              </span>
            </button>
            <span className="absolute -right-1.5 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#FF8183] px-1 text-sm font-medium text-cream-50">
              2
            </span>
          </div>
        </div>

        <div style={{ viewTransitionName: "header-avatar" }}>
          <AuthControls />
        </div>
      </div>
    </div>
  );
}
