import './Skeleton.scss';

interface SkeletonProps {
    width?: number | string;
    height?: number | string;
    radius?: number | string;
    className?: string;
}

export default function Skeleton({ width, height, radius, className }: SkeletonProps) {

    return (
        <span
            className={`skeleton ${className ?? ''}`}
            style={{ width, height, borderRadius: radius }}
            aria-hidden='true'
        />
    )
}
