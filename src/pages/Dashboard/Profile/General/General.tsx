import DashboardContentColumns from '../../../../components/Dashboard/DashboardContentColumns/DashboardContentColumns';
import ProfileInfoForm from '../../../../components/Dashboard/Profile/ProfileInfoForm/ProfileInfoForm';
import ProfileEmail from '../../../../components/Dashboard/Profile/ProfileEmail/ProfileEmail';
import ProfileDetails from '../../../../components/Dashboard/Profile/ProfileDetails/ProfileDetails';
import ProfileDangerZone from '../../../../components/Dashboard/Profile/ProfileDangerZone/ProfileDangerZone';

import { SITE_NAME } from '../../../../data/constants';

export default function General() {

    const title = 'General';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <DashboardContentColumns className='section-profile-general'>
                <DashboardContentColumns.Main>
                    <ProfileInfoForm />
                    <ProfileEmail />
                    <ProfileDangerZone />
                </DashboardContentColumns.Main>
                <DashboardContentColumns.Aside>
                    <ProfileDetails />
                </DashboardContentColumns.Aside>
            </DashboardContentColumns>
        </>
    )
}
