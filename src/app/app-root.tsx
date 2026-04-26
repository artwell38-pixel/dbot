import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { observer } from 'mobx-react-lite';
import ErrorBoundary from '@/components/error-component/error-boundary';
import ErrorComponent from '@/components/error-component/error-component';
import ChunkLoader from '@/components/loader/chunk-loader';
import { api_base, load, save_types } from '@/external/bot-skeleton';
import { useStore } from '@/hooks/useStore';
import useTMB from '@/hooks/useTMB';
import { localize } from '@deriv-com/translations';
import './app-root.scss';

const PENDING_BOT_KEY = 'dt_pending_bot_v1';

/**
 * Picks up a bot stashed by the Free Bots page (when the user clicked "Load
 * into Bot Builder" before the Blockly workspace was ready) and loads it once
 * the workspace becomes available.
 */
const usePendingBotAutoLoad = (dashboard?: { setActiveTab: (n: number) => void }) => {
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const raw = sessionStorage.getItem(PENDING_BOT_KEY);
        if (!raw) return;
        let parsed: { name: string; xml: string } | null = null;
        try {
            parsed = JSON.parse(raw);
        } catch {
            sessionStorage.removeItem(PENDING_BOT_KEY);
            return;
        }
        if (!parsed?.xml) return;

        let attempts = 0;
        const maxAttempts = 60; // ~30s
        const tryLoad = async () => {
            attempts += 1;
            const ws = (window as any).Blockly?.derivWorkspace;
            if (!ws) {
                if (attempts >= maxAttempts) {
                    sessionStorage.removeItem(PENDING_BOT_KEY);
                    return;
                }
                setTimeout(tryLoad, 500);
                return;
            }
            try {
                await load({
                    block_string: parsed!.xml,
                    file_name: parsed!.name,
                    workspace: ws,
                    from: save_types.LOCAL,
                    drop_event: null,
                    strategy_id: null,
                    showIncompatibleStrategyDialog: null,
                });
                dashboard?.setActiveTab(1);
                window.location.hash = 'bot_builder';
            } catch (err) {
                console.error('Auto-load pending bot failed:', err);
            } finally {
                sessionStorage.removeItem(PENDING_BOT_KEY);
            }
        };
        // Give the workspace a moment to mount on first paint
        setTimeout(tryLoad, 600);
    }, [dashboard]);
};

const AppContent = lazy(() => import('./app-content'));

const AppRootLoader = () => {
    return <ChunkLoader message={localize('Loading...')} />;
};

const ErrorComponentWrapper = observer(() => {
    const { common } = useStore();

    if (!common.error) return null;

    return (
        <ErrorComponent
            header={common.error?.header}
            message={common.error?.message}
            redirect_label={common.error?.redirect_label}
            redirectOnClick={common.error?.redirectOnClick}
            should_clear_error_on_click={common.error?.should_clear_error_on_click}
            setError={common.setError}
            redirect_to={common.error?.redirect_to}
            should_redirect={common.error?.should_redirect}
        />
    );
});

const AppRoot = () => {
    const store = useStore();
    const api_base_initialized = useRef(false);
    const [is_api_initialized, setIsApiInitialized] = useState(false);
    const [is_tmb_check_complete, setIsTmbCheckComplete] = useState(false);
    const [, setIsTmbEnabled] = useState(false);
    const { isTmbEnabled } = useTMB();

    // Effect to check TMB status - independent of API initialization
    useEffect(() => {
        const checkTmbStatus = async () => {
            try {
                const tmb_status = await isTmbEnabled();
                const final_status = tmb_status || window.is_tmb_enabled === true;

                setIsTmbEnabled(final_status);

                setIsTmbCheckComplete(true);
            } catch (error) {
                console.error('TMB check failed:', error);
                setIsTmbCheckComplete(true);
            }
        };

        checkTmbStatus();
    }, []);

    // Initialize API when TMB check is complete with timeout fallback
    useEffect(() => {
        if (!is_tmb_check_complete) {
            return; // Wait until TMB check is complete
        }

        const timeoutId = setTimeout(() => {
            if (!is_api_initialized) {
                setIsApiInitialized(true);
            }
        }, 5000);

        const initializeApi = async () => {
            if (!api_base_initialized.current) {
                try {
                    await api_base.init();
                    api_base_initialized.current = true;
                } catch (error) {
                    console.error('API initialization failed:', error);
                    api_base_initialized.current = false;
                } finally {
                    setIsApiInitialized(true);
                    clearTimeout(timeoutId); // Clear timeout if API init completes
                }
            }
        };

        initializeApi();
        return () => clearTimeout(timeoutId);
    }, [is_tmb_check_complete]);

    usePendingBotAutoLoad(store?.dashboard);

    if (!store || !is_api_initialized) return <AppRootLoader />;

    return (
        <Suspense fallback={<AppRootLoader />}>
            <ErrorBoundary root_store={store}>
                <ErrorComponentWrapper />
                <AppContent />
            </ErrorBoundary>
        </Suspense>
    );
};

export default AppRoot;
