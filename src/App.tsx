import React, { useState, useEffect } from 'react';
import { useRoute, Switch, Route } from 'wouter';
import { Layout } from './components/Layout';
import { OnboardingView } from './pages/OnboardingView';
import { MarketplaceView } from './pages/MarketplaceView';
import { PersonalityView } from './pages/PersonalityView';
import { QueueView } from './pages/QueueView';
import { AuctionView } from './pages/AuctionView';
import { SessionRoomView } from './pages/SessionRoomView';
import { GroupSessionsView } from './pages/GroupSessionsView';
import { RecordingsMarketplaceView } from './pages/RecordingsMarketplaceView';
import { CreatorStudioView } from './pages/CreatorStudioView';
import { SocialDashboardView } from './pages/SocialDashboardView';
import { SubscriptionsView } from './pages/SubscriptionsView';
import { PayoutsView } from './pages/PayoutsView';
import { User } from './types';

export default function App() {
  const [user, setUser] = useState<User | undefined>(undefined);
  const [isHome] = useRoute('/');

  useEffect(() => {
    async function loadMe() {
      try {
        const res = await fetch('/api/me');
        if (res.ok) {
          setUser(await res.json());
        }
      } catch (e) {
        console.error('Failed to load user', e);
      }
    }
    loadMe();
  }, []);

  if (isHome) {
    return <OnboardingView />;
  }

  return (
    <Layout user={user}>
      <Switch>
        <Route path="/marketplace" component={MarketplaceView} />
        <Route path="/personality/:id" component={PersonalityView} />
        <Route path="/queue/:id" component={QueueView} />
        <Route path="/auction/:id" component={AuctionView} />
        <Route path="/session/:id" component={SessionRoomView} />
        <Route path="/group-sessions" component={GroupSessionsView} />
        <Route path="/recordings">
          <RecordingsMarketplaceView user={user} />
        </Route>
        <Route path="/creator" component={CreatorStudioView} />
        <Route path="/social" component={SocialDashboardView} />
        <Route path="/subscriptions">
          <SubscriptionsView user={user} />
        </Route>
        <Route path="/payouts" component={PayoutsView} />
        <Route component={MarketplaceView} />
      </Switch>
    </Layout>
  );
}
