import { SITE_NAME } from '../../../../data/constants';

import './Security.scss';

export default function Security() {

    const title = 'Security';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <div className='section-profile-security'>
            </div>
        </>
    )
}
