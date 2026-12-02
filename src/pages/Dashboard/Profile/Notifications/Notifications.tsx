import DashboardContentColumns from '../../../../components/Dashboard/DashboardContentColumns/DashboardContentColumns';
import NotificationsForm from '../../../../components/Dashboard/Profile/NotificationsForm/NotificationsForm';

import { SITE_NAME } from '../../../../data/constants';

export default function Notifications() {

    const title = 'Notifications';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <DashboardContentColumns className='section-profile-notifications'>
                <DashboardContentColumns.Main>
                    <NotificationsForm />
                </DashboardContentColumns.Main>
            </DashboardContentColumns>
        </>
    )
}
