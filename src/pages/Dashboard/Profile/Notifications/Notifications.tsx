import NotificationsForm from '../../../../components/Dashboard/Profile/NotificationsForm/NotificationsForm';

import { SITE_NAME } from '../../../../data/constants';

import './Notifications.scss';

export default function Notifications() {

    const title = 'Notifications';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <div className='section-profile-notifications'>
                <NotificationsForm />
            </div>
        </>
    )
}
