import { SITE_NAME } from '../../../data/constants';

export default function Settings() {

    const title = 'Settings';

    return (
        <>
            <title>{`${title} | ${SITE_NAME}`}</title>
            <div className='section-settings'>
            </div>
        </>
    )
}
