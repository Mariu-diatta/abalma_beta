import React, { useEffect, useState, useMemo } from 'react';
import { Search, TrendingUp, Users, ShoppingBag, MessageCircle, Bell, Sparkles } from 'lucide-react';

import GridLayoutProduct from '../features/GridLayoutProducts';
import ServicesPlatforms from '../components/AbalmaActivities';
import SubscriptionsPage from './SubscriptionCard';
import TestimonialCarousel from '../components/Testimony';
import ServicesSection from '../features/ServiceSections';
import AffichePortal from '../components/AffichPub';
import AttentionAlertMessage from '../components/AlertMessage';
import TitleCompGen, { TitleCompGenLitle } from '../components/TitleComponentGen';
import UserCard from '../components/Fournisseurs';
import SellerStoriesBar from '../features/SellerStoriesBar';
import api from '../services/Axios';
import { useTranslation } from 'react-i18next';
import { useSelector } from "react-redux";
import { useOpenChatRoom } from '../components/UseOpenChatRoom';
import { CONSTANTS, ENDPOINTS } from '../utils';

/* ---------- petits composants utilitaires (local) ---------- */

const StatPill = ({ icon: Icon, label, value, tone = 'indigo', className = "flex items-center gap-2 rounded-xl" }) => (
    <div className={`flex flex-col justify-center items-center ${className} bg-${tone}-50 px-3 py-2 border border-${tone}-100 transition-shadow hover:shadow-sm`}>
        <div className={`h-8 w-8 rounded-lg bg-${tone}-500/10 flex items-center justify-center`}>
            <Icon className={`h-4 w-4 text-${tone}-600`} />
        </div>
        <div className="leading-tight flex flex-row items-center justify-center gap-2">
            <p className="text-[11px] text-gray-500">{label}</p>
            <p className="text-[12px] font-semibold text-gray-800 rounded-full">{value}</p>
        </div>
    </div>
);

const SectionCard = ({ children, className = '' }) => (
    <div className={`bg-white/90 backdrop-blur border border-slate-200/70 shadow-md shadow-slate-200/50 rounded-2xl transition-shadow hover:shadow-lg ${className}`}>
        {children}
    </div>
);

const SectionHeader = ({ emoji, title, action = 'Voir tout', onAction }) => (
    <div className="flex items-center justify-between mb-3 px-1">
        <span className="flex items-center gap-2">
            <span className="flex items-center justify-center h-7 w-7 rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 text-base shrink-0">
                {emoji}
            </span>
            <TitleCompGenLitle title={title} />
        </span>
        <button
            onClick={onAction}
            className="hidden text-xs font-semibold text-indigo-600 hover:text-indigo-700 hover:underline"
        >
            {action}
        </button>
    </div>
);

const LivePulse = () => (
    <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
    </span>
);

/* ---------- HOME ---------- */

const
    TABS = [
        { id: 'products', label: 'products', icon: ShoppingBag },
        { id: 'sellers', label: 'sellers', icon: Users },
        { id: 'trending', label: 'trending', icon: TrendingUp },
    ];

const HomeContain = () => {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState('products');
    const [clients, setClients] = useState([]);
    const [query, setQuery] = useState('');
    const user = useSelector((state) => state.auth.user);
    const { openRoomWith, loadingChat } = useOpenChatRoom({ user });
    const countNumberProducts = useSelector(state => state.cart.numberProduct)

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const { data } = await api.get(`${ENDPOINTS.PUBLIC_CLIENT}`);
                const fournisseurs = data.filter(item => item.is_fournisseur)
                if (!cancelled) setClients(fournisseurs ?? []);
            } catch (err) {
                console.error(err);
            }
        })();
        return () => { cancelled = true; };
    }, []);

    const filteredClients = useMemo(() => {
        if (!query.trim()) return clients;
        const q = query.toLowerCase();
        return clients.filter(u =>
            (u.username || u.name || '').toLowerCase().includes(q)
        );
    }, [clients, query]);

    return (
        <>
            {/* Notification bar sticky */}
            <div className="sticky top-0 z-50">
                <AttentionAlertMessage />
            </div>

            <main className="min-h-screen bg-gradient-to-b from-slate-50 via-indigo-50/30 to-purple-50/30 overflow-x-hidden mt-0">

                {/* ============ HERO / COMPOSER ============ */}
                <section className="px-1 pt-2 w-full">

                    <SectionCard className="flex flex-wrap justify-center items-start gap-3 py-2 px-0.5 space-y-4 space-x-0 relative overflow-hidden w-full ring-1 ring-indigo-100/60 items-center">

                        <div className="max-w-full flex flex-col md:flex-row items-center md:items-start justify-center gap-3">

                            {/* blob décoratif */}
                            <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-gradient-to-br from-indigo-300/40 to-purple-300/30 blur-3xl" />

                            {/* Quick stats */}
                            <div className="flex flex-row items-center hidden md:flex gap-3 ">
                                <StatPill icon={Users} label={t("sellers")} value={clients.length || '—'} tone="indigo" className="rounded-md" />
                                <StatPill icon={ShoppingBag} label={t("products")} value={`+${countNumberProducts}`} tone="purple" className="rounded-md" />
                                <StatPill icon={MessageCircle} label="Discussions" value="87" tone="emerald" className="hidden" />
                                <StatPill icon={Bell} label="Live" value="24 en ligne" tone="rose" className="hidden" />
                            </div>

                            <div className="text-center relative">
                                <div>
                                    <TitleCompGen title={t("social_market")} />
                                    <p className="text-sm text-gray-500 mt-1">
                                        {t("discover_products")}
                                    </p>
                                </div>
                            </div>

                            {/* Quick stats */}
                            <div className="flex items-center block md:hidden gap-3">
                                <StatPill icon={Users} label={t("sellers")} value={clients.length || '—'} tone="indigo" className="w-auto rounded-md" />
                                <StatPill icon={ShoppingBag} label={t("products")} value={`+${countNumberProducts}`} tone="purple" className="w-auto rounded-md" />
                                <StatPill icon={MessageCircle} label="Discussions" value="87" tone="emerald" className="hidden" />
                                <StatPill icon={Bell} label="Live" value="24 en ligne" tone="rose" className="hidden" />
                            </div>


                        </div>

                        <div className="max-w-full">

                            {/* Search bar façon réseau social */}
                            <div className="relative md:w-1/2 md:mx-auto hidden">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-indigo-400" />
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder={t("search_placeholder")}
                                    className="w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-4 py-2.5 text-sm placeholder:text-gray-400 shadow-sm focus:bg-white focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100 focus:shadow-md outline-none transition-all"
                                />
                            </div>

                            {/* Tabs */}
                            <div className="flex  items-start justify-center gap-2 px-4 py-2 overflow-x-auto no-scrollbar overflow-y-hidden mx-auto scrollbor_hidden w-full ">
                                {TABS?.map(({ id, label, icon: Icon }) => {
                                    const active = activeTab === id;
                                    return (
                                        <button
                                            key={id}
                                            onClick={() => setActiveTab(id)}
                                            className={`flex flex-col items-center gap-0 p-2 py-3 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200
                                                ${active
                                                    ? 'bg-gradient-to-r from-indigo-300 to-purple-300 text-white shadow-md shadow-indigo-200 scale-[1.03]'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-[1.02]'}`}
                                        >
                                            <Icon className="h-4 w-4" />
                                            {t(label)}
                                        </button>
                                    );
                                })}
                            </div>

                        </div>

                    </SectionCard>

                </section>

                {/* ============ STORIES VENDEURS ============ */}
                {
                    user? 
                    <section className="px-1 mt-5 hidden">
                        <SectionCard className="py-3">
                            <SellerStoriesBar />
                        </SectionCard>
                    </section>
                    :
                    null
                }

                {/* ============ FEED PRINCIPAL ============ */}
                <section className="px-0 mt-5 w-full">
                    <SectionHeader
                        emoji="🔥"
                        title={
                            activeTab === CONSTANTS.PRODUCTS ? t("popular_products") :
                                activeTab === CONSTANTS.SELERS ? t("active_sellers") :
                                    t("trending_now")
                        }
                    />
                    <SectionCard className="py-1 px-0 w-full">

                        {activeTab === CONSTANTS.PRODUCTS && <GridLayoutProduct/>}

                        {activeTab === CONSTANTS.SELERS && (

                            (filteredClients.length > 0) ? (
                                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                    {filteredClients.map((currentSelectedUser) => (
                                        <UserCard
                                            key={currentSelectedUser.id}
                                            selectedUserToSeeProfil={currentSelectedUser}
                                            onMessage={() => openRoomWith(currentSelectedUser)}
                                            disabled={loadingChat}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="py-12 text-center text-sm text-gray-500">
                                    {t("no_sellers_found")}
                                </div>
                            )
                        )}

                        {activeTab === CONSTANTS.TRENDINGS && (
                            <div className="p-6 text-center text-sm text-gray-500">
                                <Sparkles className="mx-auto h-6 w-6 text-indigo-400 mb-2" />
                                {t("trends_coming_soon")}
                            </div>
                        )}

                    </SectionCard>

                </section>

                {/* ============ PUB / AFFICHE ============ */}
                <section className="px-1 mt-6">
                    <SectionCard className="overflow-hidden">
                        <AffichePortal />
                    </SectionCard>
                </section>

                {/* ============ LIVE ACTIVITY ============ */}
                <section className="px-1 mt-6">
                    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-400 via-violet-300 to-purple-300 text-white p-4 shadow-lg shadow-indigo-100/60">
                        <div className="absolute -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
                        <div className="absolute -top-8 -left-8 h-28 w-28 rounded-full bg-white/10 blur-2xl" />
                        <div className="relative flex items-start justify-between gap-3">
                            <div>
                                <h3 className="flex items-center gap-2 text-sm font-semibold">
                                    <LivePulse /> {t("real_time_activity")}
                                </h3>
                                <p className="text-xs opacity-90 mt-1">
                                    {t("recent_activity")}
                                </p>
                            </div>
                            <span className="rounded-full bg-white/20 backdrop-blur px-2.5 py-1 text-[11px] font-medium">
                                {t("online_24")}
                            </span>
                        </div>
                    </div>
                </section>

                {/* ============ SERVICES ============ */}
                <section className="px-1 mt-6 space-y-3">
                    <SectionHeader emoji="🚀" title="Services & opportunités" />
                    <SectionCard className="p-2">
                        <ServicesPlatforms />
                    </SectionCard>
                    <SectionCard className="p-2">
                        <ServicesSection />
                    </SectionCard>
                </section>

                {/* ============ SUBSCRIPTIONS ============ */}
                <section className=" mt-6">


                    <SectionHeader
                        emoji="💎"
                        title={t("boost_visibility")}
                    />

                    <p className="text-xs opacity-90 relative mt-1">
                        {t("go_pro_priority")}
                    </p>


                    <SectionCard className="px-0">
                        <SubscriptionsPage />
                    </SectionCard>

                </section>

                {/* ============ TESTIMONIALS ============ */}
                <section className="px-1 mt-6 pb-10">
                    <SectionHeader emoji="💬" title={t("user_reviews")} action="" />
                    <SectionCard className="px-0 py-3">
                        <TestimonialCarousel autoplay autoplayInterval={6000} />
                    </SectionCard>
                </section>

            </main>
        </>
    );
};

export default HomeContain;