'use client';

import { Suspense, useEffect } from 'react';

import { HomeCalendar } from '@/widgets/calendar';
import { NotificationBell } from '@/widgets/notification';
import { LatestSystemNoticePopupCard } from '@/widgets/system-notices';

import { useMyInfoSuspenseQuery } from '@/entities/auth';

import {
  trackMixpanelEvent,
  trackMixpanelHomeReached,
} from '@/shared/lib/analytics';

import { HomeActionSections } from './HomeActionSections';

export function HomePageContent() {
  const { data: myInfo } = useMyInfoSuspenseQuery();

  useEffect(() => {
    if (myInfo.onboardingStatus !== 'ACTIVE') return;
    if (
      myInfo.academicStatus !== 'ENROLLED' &&
      myInfo.academicStatus !== 'GRADUATED'
    ) {
      return;
    }

    trackMixpanelHomeReached({
      userId: myInfo.id,
      academicStatus: myInfo.academicStatus,
    });
    trackMixpanelEvent({ name: 'home_viewed' });
  }, [myInfo.academicStatus, myInfo.id, myInfo.onboardingStatus]);

  const isEnrolled = myInfo.academicStatus === 'ENROLLED';

  return (
    <div className="tablet:px-5 tablet:pt-5 min-h-full bg-white">
      <div className="max-w-desktop tablet:pb-8 mx-auto w-full pb-(--mobile-nav-clearance)">
        <HomeCalendar
          key={myInfo.id}
          userId={myInfo.id}
          isEnrolled={isEnrolled}
          headerAction={<NotificationBell />}
          banner={
            <Suspense fallback={null}>
              <LatestSystemNoticePopupCard />
            </Suspense>
          }
        />

        <HomeActionSections isEnrolled={isEnrolled} />
      </div>
    </div>
  );
}
