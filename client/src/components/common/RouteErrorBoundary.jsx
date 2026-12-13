import { t as translate } from 'i18next';
import React from 'react';
import { Button, Result } from 'antd';

const CHUNK_RELOAD_KEY = 'optiwork:chunk-reload-ts';

export function isChunkLoadError(error) {
  const msg = String(error?.message || error || '');
  return (
    /Failed to fetch dynamically imported module/i.test(msg) ||
    /Importing a module script failed/i.test(msg) ||
    /Loading chunk .* failed/i.test(msg) ||
    error?.name === 'ChunkLoadError'
  );
}

export function tryReloadOnceForStaleChunk() {
  try {
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
    if (Date.now() - last > 15000) {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
      window.location.reload();
      return true;
    }
  } catch {
    /* ignore storage errors */
  }
  return false;
}

export default class RouteErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    if (isChunkLoadError(error)) {
      tryReloadOnceForStaleChunk();
    }
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div style={{ padding: '48px 20px', display: 'flex', justifyContent: 'center' }}>
        <Result
          status="warning"
          title={translate('common.unableToDisplayThisPage')}
          subTitle={translate('common.theAppMayHaveBeenUpdatedOr')}
          extra={[
            <Button key="reload" type="primary" onClick={() => window.location.reload()}>
              {translate('common.reloadPage')}
            </Button>,
            <Button
              key="home"
              onClick={() => {
                this.setState({ error: null });
                window.location.assign('/dashboard');
              }}
            >
              {translate('common.backToDashboard')}
            </Button>,
          ]}
        />
      </div>
    );
  }
}
