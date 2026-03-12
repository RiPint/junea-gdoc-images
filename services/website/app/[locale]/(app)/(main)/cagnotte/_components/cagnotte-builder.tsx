'use client';

import { useTranslations } from 'next-intl';
import { useState, useEffect, useCallback } from 'react';
import { CagnotteCustomizePanel } from './cagnotte-customize-panel';
import { CagnotteSettingsPanel } from './cagnotte-settings-panel';
import { CagnotteMainView } from './cagnotte-main-view';
import { CagnotteShareView } from './cagnotte-share-view';
import { CagnotteContributionsView } from './cagnotte-contributions-view';
import { PaymentSetupSection } from './payment-setup-section';
import { BuilderLayout } from '@/components/builder/builder-layout';
import { BuilderSidebar, type BuilderSidebarTab } from '@/components/builder/builder-sidebar';
import type { CagnotteConfig, GiftItem, Contribution, CagnotteStats } from './cagnotte-types';
import {
  getCagnotteConfig,
  saveCagnotteConfig,
  getCagnotteShareToken,
  getCagnotteContributions,
  getCagnotteStats,
  getPaymentAccountStatus,
  toggleCagnotteVisibility,
} from '@actions/cagnotte';

type TabType = 'customize' | 'share' | 'contributions';
type SidebarTab = 'customize' | 'security';

function createDefaultConfig(): CagnotteConfig {
  return {
    title: 'Notre liste de mariage',
    description: '',
    objective: null,
    goal: 5000,
    mode: 'free',
    theme: 'elegant',
    coverImage: null,
    coverImageHeight: 200,
    coverImagePosition: 'center',
    isPublished: false,
    titleFont: null,
    backgroundColor: null,
    textColor: null,
    accentColor: null,
  };
}

export function CagnotteBuilder() {
  const t = useTranslations('cagnotte');
  const [activeTab, setActiveTab] = useState<TabType>('customize');
  const [sidebarTab, setSidebarTab] = useState<SidebarTab>('customize');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isToggling, setIsToggling] = useState(false);
  const [config, setConfig] = useState<CagnotteConfig | null>(null);
  const [items, setItems] = useState<GiftItem[]>([]);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [stats, setStats] = useState<CagnotteStats>({ totalAmount: 0, count: 0, percentOfGoal: 0 });
  const [weddingToken, setWeddingToken] = useState<string | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<{
    kycStatus: string | null;
    hasAccount: boolean;
    hasWallet: boolean;
    hasBankAccount: boolean;
  }>({ kycStatus: null, hasAccount: false, hasWallet: false, hasBankAccount: false });

  useEffect(() => {
    async function loadData() {
      try {
        const [savedConfig, token, contribs, savedStats, paymentInfo] = await Promise.all([
          getCagnotteConfig(),
          getCagnotteShareToken(),
          getCagnotteContributions().catch(() => []),
          getCagnotteStats().catch(() => ({ totalAmount: 0, count: 0, percentOfGoal: 0 })),
          getPaymentAccountStatus().catch(() => null),
        ]);
        if (savedConfig) {
          setConfig({
            title: savedConfig.title,
            description: savedConfig.description,
            objective: savedConfig.objective,
            goal: savedConfig.goal,
            mode: savedConfig.mode as CagnotteConfig['mode'],
            theme: savedConfig.theme,
            coverImage: savedConfig.coverImage,
            coverImageHeight: savedConfig.coverImageHeight ?? 200,
            coverImagePosition: savedConfig.coverImagePosition ?? 'center',
            isPublished: savedConfig.isPublished,
            titleFont: savedConfig.titleFont ?? null,
            backgroundColor: savedConfig.backgroundColor ?? null,
            textColor: savedConfig.textColor ?? null,
            accentColor: savedConfig.accentColor ?? null,
          });
          setItems((savedConfig.items ?? []).map((item: Record<string, unknown>) => ({
            id: String(item.id),
            title: String(item.title),
            description: item.description ? String(item.description) : null,
            targetAmount: Number(item.targetAmount),
            imageUrl: item.imageUrl ? String(item.imageUrl) : null,
            sortOrder: Number(item.sortOrder ?? 0),
          })));
        } else {
          setConfig(createDefaultConfig());
        }
        setWeddingToken(token);
        setContributions(contribs as Contribution[]);
        setStats((savedStats as CagnotteStats) ?? { totalAmount: 0, count: 0, percentOfGoal: 0 });
        if (paymentInfo) {
          setPaymentStatus({
            kycStatus: paymentInfo.kycStatus,
            hasAccount: paymentInfo.hasAccount,
            hasWallet: paymentInfo.hasWallet,
            hasBankAccount: paymentInfo.hasBankAccount,
          });
        }
      } catch (error) {
        console.error('Failed to load cagnotte config:', error);
        setConfig(createDefaultConfig());
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const handleConfigChange = useCallback(async (newConfig: CagnotteConfig) => {
    setConfig(newConfig);
    setIsSaving(true);
    try {
      await saveCagnotteConfig({
        title: newConfig.title,
        description: newConfig.description,
        objective: newConfig.objective,
        goal: newConfig.goal,
        mode: newConfig.mode,
        theme: newConfig.theme,
        coverImage: newConfig.coverImage,
        coverImageHeight: newConfig.coverImageHeight,
        coverImagePosition: newConfig.coverImagePosition,
        titleFont: newConfig.titleFont,
        backgroundColor: newConfig.backgroundColor,
        textColor: newConfig.textColor,
        accentColor: newConfig.accentColor,
      });
    } catch (error) {
      console.error('Failed to save cagnotte config:', error);
    } finally {
      setIsSaving(false);
    }
  }, []);

  async function handleToggleVisibility() {
    if (!config) return;
    setIsToggling(true);
    try {
      const result = await toggleCagnotteVisibility();
      if (result.success && result.isPublished !== undefined) {
        setConfig({ ...config, isPublished: result.isPublished });
      }
    } catch (error) {
      console.error('Failed to toggle cagnotte visibility:', error);
    } finally {
      setIsToggling(false);
    }
  }

  if (isLoading || !config) {
    return (
      <div className="flex flex-col flex-1 px-8 pt-6 items-center justify-center">
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-neutral-300 border-t-neutral-600" />
      </div>
    );
  }

  const headerTabs: { id: TabType; label: string }[] = [
    { id: 'customize', label: t('builder.tabs.customize') },
    { id: 'share', label: t('builder.tabs.share') },
    { id: 'contributions', label: t('builder.tabs.contributions') },
  ];

  const sidebarTabs: BuilderSidebarTab[] = [
    {
      id: 'customize',
      label: t('builder.panel.title'),
      icon: 'palette',
      content: <CagnotteCustomizePanel config={config} onConfigChange={handleConfigChange} />,
    },
    {
      id: 'security',
      label: t('builder.settings.tab_title'),
      icon: 'lock',
      content: (
        <CagnotteSettingsPanel
          isPublished={config.isPublished}
          isToggling={isToggling}
          onTogglePublish={handleToggleVisibility}
        />
      ),
    },
  ];

  return (
    <BuilderLayout
      title={t('title')}
      subtitle={t('builder.description')}
      isSaving={isSaving}
      savingLabel={t('builder.saving')}
      controls={
        <div className="flex items-center gap-1">
          {headerTabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1 text-sm font-medium rounded-lg transition-colors ${
                activeTab === tab.id
                  ? 'bg-[#EBE6DB] text-neutral-900'
                  : 'bg-[#F6F2E9] text-neutral-900 hover:bg-[#EBE6DB]/50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      }
      sidebar={
        <BuilderSidebar
          tabs={sidebarTabs}
          activeTab={sidebarTab}
          onTabChange={(id) => setSidebarTab(id as SidebarTab)}
        />
      }
    >
      {activeTab === 'customize' && (
        <div
          className="min-h-full"
          style={{
            backgroundColor: config.backgroundColor || '#F6F2E9',
            fontFamily: config.titleFont ? `'${config.titleFont}', sans-serif` : undefined,
            color: config.textColor || '#000000',
          }}
        >
          <CagnotteMainView
            config={config}
            items={items}
            stats={stats}
            onConfigChange={handleConfigChange}
            onItemsChange={setItems}
          />
          <div className="max-w-[700px] px-6 pb-8">
            <PaymentSetupSection
              kycStatus={paymentStatus.kycStatus}
              hasAccount={paymentStatus.hasAccount}
              hasWallet={paymentStatus.hasWallet}
              hasBankAccount={paymentStatus.hasBankAccount}
            />
          </div>
        </div>
      )}
      {activeTab === 'share' && (
        <CagnotteShareView
          weddingToken={weddingToken}
          isPublished={config.isPublished}
          onPublish={async () => {
            const newConfig = { ...config, isPublished: true };
            setConfig(newConfig);
          }}
        />
      )}
      {activeTab === 'contributions' && (
        <CagnotteContributionsView contributions={contributions} stats={stats} />
      )}
    </BuilderLayout>
  );
}
