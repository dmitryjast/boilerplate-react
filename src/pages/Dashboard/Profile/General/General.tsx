import ProfileInfoForm from '../../../../components/Dashboard/Profile/ProfileInfoForm/ProfileInfoForm';
import ProfileEmail from '../../../../components/Dashboard/Profile/ProfileEmail/ProfileEmail';
import ProfileDetails from '../../../../components/Dashboard/Profile/ProfileDetails/ProfileDetails';
import ProfileDangerZone from '../../../../components/Dashboard/Profile/ProfileDangerZone/ProfileDangerZone';

import { SITE_NAME } from '../../../../data/constants';

import './General.scss';

export default function General() {

    const title = 'General';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <div className='section-profile-general'>
                <ProfileInfoForm />
                <ProfileEmail />
                <ProfileDetails />
                <ProfileDangerZone />
            </div>
        </>
    )
}
