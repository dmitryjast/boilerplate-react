import { SITE_NAME } from '../../../../data/constants';

import './General.scss';

export default function General() {

    const title = 'General';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <div className='section-profile-general'>
            </div>
        </>
    )
}
