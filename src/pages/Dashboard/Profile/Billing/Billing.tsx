import { SITE_NAME } from '../../../../data/constants';

import './Billing.scss';

export default function Billing() {

    const title = 'Billing';

    return (
        <>
            <title>{`${title} | Profile | ${SITE_NAME}`}</title>
            <div className='section-profile-billing'>
            </div>
        </>
    )
}
