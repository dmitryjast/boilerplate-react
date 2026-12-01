import ChangePasswordForm from '../../../../components/Dashboard/Profile/ChangePasswordForm/ChangePasswordForm';
import SignOutOtherDevices from '../../../../components/Dashboard/Profile/SignOutOtherDevices/SignOutOtherDevices';

import { SITE_NAME } from '../../../../data/constants';

import './Security.scss';

export default function Security() {

    const title = 'Security';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <div className='section-profile-security'>
                <ChangePasswordForm />
                <SignOutOtherDevices />
            </div>
        </>
    )
}
