import { ImageResponse } from 'next/og';

export const size = {
    width: 1200,
    height: 630,
};

export const contentType = 'image/png';

const coreStack = ['Java', 'Spring Boot', 'PostgreSQL', 'Docker', 'REST API', 'Linux'];

export default function OpenGraphImage() {
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '64px 72px',
                    background: 'linear-gradient(135deg, #09090b 0%, #18181b 55%, #2e1065 100%)',
                    color: '#fafafa',
                    fontFamily: 'sans-serif',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div
                        style={{
                            width: '12px',
                            height: '12px',
                            borderRadius: '9999px',
                            backgroundColor: '#10b981',
                        }}
                    />
                    <span
                        style={{
                            fontSize: '20px',
                            fontWeight: 700,
                            letterSpacing: '0.12em',
                            textTransform: 'uppercase',
                            color: '#6ee7b7',
                        }}
                    >
                        Open to Backend Developer Roles
                    </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                    <div
                        style={{
                            fontSize: '76px',
                            fontWeight: 900,
                            letterSpacing: '-0.04em',
                            lineHeight: 1.05,
                        }}
                    >
                        Arly
                    </div>
                    <div
                        style={{
                            fontSize: '36px',
                            fontWeight: 700,
                            color: '#c084fc',
                        }}
                    >
                        Backend Developer · APIs, Databases &amp; DevOps
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            flexWrap: 'wrap',
                            gap: '12px',
                            marginTop: '12px',
                        }}
                    >
                        {coreStack.map((tech) => (
                            <div
                                key={tech}
                                style={{
                                    padding: '10px 20px',
                                    borderRadius: '12px',
                                    backgroundColor: 'rgba(168, 85, 247, 0.14)',
                                    border: '1px solid rgba(192, 132, 252, 0.35)',
                                    fontSize: '22px',
                                    fontWeight: 700,
                                    color: '#f3e8ff',
                                }}
                            >
                                {tech}
                            </div>
                        ))}
                    </div>
                </div>

                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        borderTop: '1px solid rgba(255, 255, 255, 0.12)',
                        paddingTop: '24px',
                        fontSize: '22px',
                        color: '#a1a1aa',
                    }}
                >
                    <span>arly.tigaempat.com</span>
                    <span>Live Portfolio &amp; ATS Resume</span>
                </div>
            </div>
        ),
        { ...size }
    );
}
