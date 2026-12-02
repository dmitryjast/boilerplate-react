import DashboardContentColumns from '../../../../components/Dashboard/DashboardContentColumns/DashboardContentColumns';
import ChangePasswordForm from '../../../../components/Dashboard/Profile/ChangePasswordForm/ChangePasswordForm';
import SignOutOtherDevices from '../../../../components/Dashboard/Profile/SignOutOtherDevices/SignOutOtherDevices';

import { SITE_NAME } from '../../../../data/constants';

export default function Security() {

    const title = 'Security';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <DashboardContentColumns className='section-profile-security'>
                <DashboardContentColumns.Main>
                    <ChangePasswordForm />
                </DashboardContentColumns.Main>
                <DashboardContentColumns.Aside>
                    <SignOutOtherDevices />
                </DashboardContentColumns.Aside>
            </DashboardContentColumns>
        </>
    )
}
