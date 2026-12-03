/* AMR Academy portrait set. Original 96×96 vectors; no fonts, network assets,
   stylesheets or shared SVG IDs are needed for inline or image rendering. */
(function () {
    'use strict';
    const paths = (d,fill) => `<path d="${d}" fill="${fill}"/>`;
    const line = (d,stroke,w=1.7) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    const dot = (x,y,r,c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
    const ellipse = (x,y,rx,ry,c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
    const badge = (d,left=1) => `<g transform="translate(${left?5:71} 12)" opacity=".82">${d}</g>`;
    const spark = (x,y,c) => paths(`M${x} ${y-4}l1.2 2.8L${x+4} ${y}l-2.8 1.2L${x} ${y+4}l-1.2-2.8L${x-4} ${y}l2.8-1.2Z`,c);

    const shapes = {
        soft: 'M26 39c0-12 9-19 22-19s22 7 22 19l-1 13c-1 13-10 22-21 22S28 65 27 52z',
        angular: 'M26 35c4-9 12-14 22-14 12 0 20 5 22 14v16c0 7-5 14-10 19l-8 5h-8l-9-5c-5-5-9-12-9-19z',
        heart: 'M26 36c3-10 11-16 22-16 13 0 21 8 22 18l-2 13c-2 11-10 23-20 24-10-1-18-13-20-24z',
        long: 'M28 37c1-11 9-17 20-17 12 0 20 6 20 18v14c-1 13-8 24-20 25-12 0-19-12-20-25z',
        wide: 'M24 41c0-12 10-20 24-20s24 8 24 20l-2 12c-2 12-10 19-22 19s-20-7-22-19z',
        slant: 'M28 39c1-12 9-19 22-19s21 9 20 21l-1 12c-2 12-10 21-21 21-10-1-19-11-20-23z'
    };

    function mouth(kind,inc) {
        if (kind==='grin') return paths('M42 60q6 3 12 0c-1 6-10 7-12 0Z',inc)
            +line('M44 61.9q4 1.4 8 0','#fff4e5',1.25);
        if (kind==='calm') return line('M45 62q3 1.4 7 .1',inc,1.55);
        if (kind==='side') return line('M44 62q4 2.7 8-1',inc,1.7);
        return line('M43 61q5 4 10-.1',inc,1.75);
    }
    function eyeSet(style,color) {
        if(style==='bright') return ellipse(40,47,2,2.7,color)+ellipse(57,47,2,2.7,color)+dot(40.5,46.1,.6,'#fff')+dot(57.5,46.1,.6,'#fff');
        if(style==='smile') return line('M37 47q2.6-3.2 5.2 0m12.3 0q2.6-3.2 5.2 0',color,1.9);
        if(style==='bold') return ellipse(39.5,47,1.65,2.15,color)+ellipse(57.3,47,1.65,2.15,color)
            +line('M36.4 45.4l2-1m20 0 2 1',color,1.25);
        return ellipse(40,47,1.65,2.15,color)+ellipse(56.7,47,1.65,2.15,color);
    }

    function portrait(p) {
        const halo=dot(48,45,33,p.halo)+line('M12 34a39 39 0 0 1 14-17m44 61a38 38 0 0 0 14-16',p.orbit,1.5)
            +dot(82,34,1.8,p.orbit)+dot(15,59,1.6,p.orbit)+spark(75,17,p.orbit);
        const cut=p.face || shapes.soft;
        const face=paths(cut,p.skin)+paths('M28 43c0 17 8 26 18 28 10 3 17-6 22-17-2 10-9 19-20 21-9-1-18-7-21-19z',p.shade)
            +ellipse(34.8,54,3.2,1.7,p.flush)+ellipse(61.5,54,3.2,1.7,p.flush);
        const ears=p.noEars?'':ellipse(26,48.5,4.5,6.4,p.skin)+ellipse(70,48.5,4.6,6.3,p.skin)
            +line('M25 48q2-1 3 2m43-2q-2-1-3 2',p.shade,1.4);
        const eyes=eyeSet(p.eyes || 'neutral',p.ink || '#17233a');
        const brows=p.brows ?? line('M36.8 41.8q3.2-1.8 6.3-.1m10.2 .1q2.9-1.8 6.2 0',p.hairColor || '#273349',1.55);
        return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" role="img" aria-label="${p.name}">
            <rect width="96" height="96" rx="18" fill="${p.bg}"/>${halo}${p.motif||''}
            ${p.behind||''}
            ${paths('M11 96c2-12 11-19 24-22l6-2h14l7 2c13 3 22 10 23 22z',p.top)}
            ${paths('M12 96c2-9 10-14 19-16l4 2c-5 3-7 9-7 14zM67 81c8 2 15 7 17 15H72c0-6-1-10-5-15Z',p.hem)}
            ${paths('M41 64h14v10q0 5-7 7-7-2-7-7z',p.shade)}
            ${p.garment||line('M36 74q12 12 24 0',p.trim,2.5)}
            ${ears}${face}${brows}${eyes}${line('M48 50l-1.2 4q.7 1.2 2.4 1.2',p.shade,1.6)}
            ${mouth(p.mouth,p.lip||'#863f3a')}${p.front||''}${p.extra||''}
        </svg>`;
    }

    const collection = [
        {
            name:'المستكشف', bg:'#d9ecff', halo:'#b9dcfb', orbit:'#73a9d3', skin:'#eab28a', shade:'#cb8b66', flush:'#df957a',
            top:'#285a89', hem:'#204668', trim:'#8ac5ef', face:shapes.angular, hairColor:'#202d48', mouth:'side',
            motif:badge(line('M3 11l4-5 3 3 5-6', '#3a83bb',1.2)),
            front:paths('M24 44l.5-12c1-9 7-16 15-18 10-3 15 2 20 0 8-1 13 4 13 10 0 4-2 7-4 9v12h-3l-2-9c-10 1-17-4-20-9-5 6-11 9-16 9l-1 8z','#243550')
                +line('M32 30q8-1 13-9 6 9 18 9','#50769b',2.0),
            garment:paths('M33 75l7-3 8 10-11 2zm30 0-7-3-8 10 11 2z','#a6d6f3')+line('M48 82v12','#9dc6e5',1.4),
            extra:paths('M62 85l2-2 2 2-2 5z','#f7ba56')
        },
        {
            name:'الباحثة', bg:'#daf2f4', halo:'#bbe3e9', orbit:'#65a8b9', skin:'#c88560', shade:'#a96a4d', flush:'#ca7564',
            top:'#285c70', hem:'#1c4457', trim:'#c8f4f2', face:shapes.heart, noEars:true, hairColor:'#52362a', mouth:'calm',
            motif:badge(dot(6,6,3,'#5aa0b1')+line('M6 1v10M1 6h10','#5aa0b1',1),0),
            behind:paths('M20 48c-2-17 5-31 15-35 5-3 14-3 21-1 13 3 21 14 21 28l2 29-20 13-35-6c-5-9-6-19-4-28Z','#40698b'),
            front:paths('M21 56c-2-15-1-26 7-34 5-7 15-11 23-10 13 1 22 9 24 18-10-7-15-6-19-8-4 7-11 12-22 17l-2 8-3 10 7 15 17 7-10 7-22-10z','#385674')
                +paths('M72 27c6 8 8 18 6 30l4 15-12 11-17 4 5-9 8-8 4-17-3-21z','#395b7b')
                +line('M28 60c4 10 11 16 25 21m19-50c3 13 4 26-2 40','#7898a9',1.7),
            garment:line('M46 82q13 3 24-2','#a5d8db',2)
        },
        {
            name:'مهندس الميدان', bg:'#e5ecfd', halo:'#cbdcfa', orbit:'#758cbd', skin:'#9d654e', shade:'#80513e', flush:'#9e5b54',
            top:'#24507b', hem:'#1c385e', trim:'#e5effa', face:shapes.angular, eyes:'bold', hairColor:'#211f2b', lip:'#6e3a3b',
            motif:badge(line('M4 12V4l9 8zm3-2h3L7 7z','#708cc1',1.15)),
            behind:paths('M23 34c0-6 4-11 12-12h27c5 0 11 5 11 11v14H23z','#28253b'),
            front:paths('M24 35c0-12 10-21 24-21s24 9 24 21H24Z','#ffd276')
                +paths('M43 13h10v19H43z','#f5ab34')
                +paths('M22 33h52c3 0 4 2 4 4 0 2-2 3-5 3H23c-4 0-5-2-5-4 0-2 2-3 4-3Z','#f1a82f')
                +line('M29 30q3-8 9-10m20 0q6 4 8 9','#ffeaba',2),
            garment:paths('M32 76l5-1 4 21H32zm32 0-5-1-4 21h9z','#efbf63')
                +paths('M32 88h7l.6 3h-7.6zm25 0h7l.8 3H56z','#fff4c9')
        },
        {
            name:'صانعة المستقبل', bg:'#e3eafc', halo:'#cdd9f6', orbit:'#7c9ccc', skin:'#b17659', shade:'#985e46', flush:'#bc6e66',
            top:'#415a88', hem:'#344470', trim:'#83bfdb', face:shapes.wide, eyes:'bright', hairColor:'#2f2838', mouth:'grin',
            behind:dot(30,22,11,'#32293d')+dot(61,18,9,'#272133')+dot(74,27,9,'#332940')
                +dot(23,32,8,'#312940')+dot(70,34,9,'#31273b')+dot(42,16,11,'#30263a'),
            front:paths('M23 36c-1-10 8-15 16-17 17-7 29 1 34 13l-3 9-4 3-2-11c-4 2-8-1-10-3-5 5-12 5-19 3l-5 9-5-1z','#392c46')
                +line('M24 29q21-17 48 1','#6bb8c9',3.2)+line('M27 27q21-14 43 0','#b8e9ee',.9),
            extra:dot(25,55,2.6,'#fedc84')+dot(71,55,2.6,'#fedc84'),
            garment:line('M35 76q13 1 26 0','#ace1ef',2)+line('M38 85l3-3 3 3m8 0 3-3 3 3','#88b0d4',1.5)
        },
        {
            name:'المصمّمة', bg:'#e8e7fa', halo:'#dad7f3', orbit:'#9c90c7', skin:'#f4c6a9', shade:'#d69b83', flush:'#eca49c',
            top:'#3e6086', hem:'#2b4a70', trim:'#ecbe92', face:shapes.slant, eyes:'bold', hairColor:'#714137', mouth:'side',
            motif:badge(line('M3 11l1-4 6-6 3 3-6 6zM9 2l3 3','#957eb8',1.2),0),
            behind:paths('M21 35c-2-12 8-24 20-24 5 0 7 1 10 1 12-2 24 7 24 21l1 27-9 7H29l-9-8z','#764843'),
            front:paths('M19 36c2-13 9-19 16-23 7-4 14-3 19 0 15-2 21 9 20 20l-1 13-5 14-4-2 2-16-2-11C54 28 48 25 44 19c-7 7-12 11-20 17l2 17-5 6z','#854f45')
                +line('M24 29q10-15 19-12m7 1q5 5 12 6','#be7a64',1.9),
            extra:line('M63 33l5 2m-6 1 5 2','#ffcd78',1.7)+dot(70,55,2,'#ffc969'),
            garment:paths('M37 75h3l8 6 8-6h3l-5 10-6-2-6 2z','#e6ba9b')
        },
        {
            name:'قارئ النجوم', bg:'#dbe8fb', halo:'#bcd0f1', orbit:'#7497cb', skin:'#c98f69', shade:'#ad7656', flush:'#ce846f',
            top:'#23436c', hem:'#172d50', trim:'#8cbcf2', face:shapes.long, eyes:'bright', hairColor:'#303651', mouth:'calm',
            motif:badge(spark(5,6,'#608dc4')+dot(11,5,1,'#6799cc')),
            behind:paths('M28 35c0-11 9-18 20-18 8 0 13 4 15 9 1 5 2 11 6 16H29z','#2e374e'),
            front:paths('M26 43l-2-9c0-12 11-16 15-16 2 0 3-5 10-6 8 0 10 3 10 6 9 0 14 6 14 14l-2 14h-3l-3-12q-17 2-19-10-3 8-16 10l-2 9z','#354660')
                +line('M31 29q8-1 13-8m4-3q3-3 8-1','#6997c0',1.8),
            extra:'<rect x="32" y="42" width="15" height="11" rx="4" fill="none" stroke="#2d587e" stroke-width="1.8"/><rect x="50" y="42" width="15" height="11" rx="4" fill="none" stroke="#2d587e" stroke-width="1.8"/>'
                +line('M47 46q1.5-2 3 0m15-2 5-2M32 44l-5-2','#2d587e',1.7),
            garment:paths('M37 74l11 9 11-9 3 3-14 11-14-11z','#80a9df')+spark(63,89,'#d8e9ff')
        },
        {
            name:'رحّالة الأطلس', bg:'#e2edf3', halo:'#c8e0e9', orbit:'#89afbe', skin:'#8f5946', shade:'#6d4438', flush:'#9a614e',
            top:'#426b75', hem:'#2c4c59', trim:'#cfdad2', face:shapes.soft, eyes:'smile', hairColor:'#3c302c', lip:'#613238',
            behind:paths('M23 37c-2-12 9-21 19-21h12c13 0 20 10 19 25l2 20-11 17H30l-9-16z','#33637a'),
            front:paths('M21 42c-1-10 1-19 7-24 11-10 25-9 35-3 7 4 10 12 11 20-6-4-11-6-19-11-9 5-18 8-27 12l-3 15-3 5z','#438096')
                +paths('M27 60c5 8 14 12 22 13l10-4 9-10 4-11 3 7c0 8-4 17-10 24l-18 8-20-7-7-10z','#2e6174')
                +line('M27 69q13 13 31 9m-34-53q13-9 32-7','#79a6ad',1.9)
                +line('M24 62l9 1m-12 3 9 2m37-1 6-4','#9ad2cd',1.4),
            garment:line('M64 83l8 4M34 84l-5 4','#b4cacc',2)
        },
        {
            name:'عازف الموجات', bg:'#e1eaf8', halo:'#c9d8f0', orbit:'#7995b9', skin:'#d59d76', shade:'#b87f60', flush:'#d08b79',
            top:'#343d61', hem:'#282f50', trim:'#a0aae0', face:shapes.wide, eyes:'smile', hairColor:'#38303d', mouth:'grin',
            motif:badge(line('M2 8h3l2-4 3 7 2-3h4','#6589b6',1.35),0),
            behind:paths('M23 41c-2-14 8-26 21-26 9-2 21 3 26 10l3 21h-7l-3-9c-14-1-20-3-27-10l-6 12z','#3b3447'),
            front:paths('M25 43l-3-9c-4-11 4-19 12-18 4-6 11-8 18-5 6 4 13 2 15 7 8 2 11 8 5 15l-4 3-1 10-3-1-3-13c-5 5-14 3-21-4l-4 7-8 4v4z','#3d3348')
                +line('M29 25q9-7 19-3','#675570',1.6),
            extra:line('M21 48v-9c0-16 11-28 27-28s27 12 27 28v9','#5d79ad',2.8)
                +paths('M22 44c-4 0-6 2-6 5v7c0 3 2 5 6 5l5-2V46zm52 0c4 0 6 2 6 5v7c0 3-2 5-6 5l-5-2V46z','#426398')
                +line('M20 49v7m56-7v7','#8ec2f3',1.65),
            garment:line('M35 75q13 10 26 0m-17 7v10m8-10v10','#a0aee2',1.6)
        },
        {
            name:'متخصّصة المختبر', bg:'#e0f0fb', halo:'#c9e7f5', orbit:'#83b5cf', skin:'#d49375', shade:'#b57159', flush:'#d78578',
            top:'#e8f5fa', hem:'#bddbe5', trim:'#7caebf', face:shapes.heart, eyes:'bright', hairColor:'#4c3444', mouth:'side',
            motif:badge(line('M4 2h6M6 2v5l-3 5q0 2 2 2h5q2 0 2-2l-3-5V2M5 10h5','#65a2be',1.2)),
            behind:dot(54,15,10,'#67445b')+paths('M24 39c0-15 10-21 24-21 12 0 23 7 24 19l-2 18H25z','#533a4a'),
            front:paths('M24 41l-1-10c1-10 9-16 17-16 6-3 12-3 21 0 9 4 11 11 11 19v9l-4-1-2-11c-7 1-12 0-17-8-5 9-11 11-19 13l-2 8z','#61435a')
                +line('M29 28q7-9 14-9m9 0 6-7','#96718a',1.4),
            extra:'<path d="M31 43h16.2l.8 2 .8-2H66v7l-3 2.5H51l-3-3-3 3H34L31 50Z" fill="#8ddbf1" fill-opacity=".3" stroke="#4793b2" stroke-width="1.7"/>'
                +line('M35 45l3-1m18 2 3-1','#f8fdff',1.5),
            garment:paths('M41 75l7 7 7-7 4 4-11 17-11-17z','#397896')
                +paths('M36 74l5 1 7 21-14-11 3-2-5-4zm24 0-5 1-7 21 14-11-3-2 5-4z','#f7fbfc')
                +line('M59 86h6','#68a9bf',2)
        },
        {
            name:'مغامر الجبال', bg:'#e8eef6', halo:'#d1e0eb', orbit:'#8aa6b9', skin:'#d8a377', shade:'#bb825a', flush:'#ce9276',
            top:'#48616b', hem:'#374f59', trim:'#cadbd9', face:shapes.long, eyes:'neutral', hairColor:'#46362b', mouth:'calm',
            motif:badge(line('M0 10l6-8 5 8m-2-3 3-4 5 7','#6699a4',1.35),0),
            behind:paths('M23 39c-2-8 1-18 6-20l35-1c6 4 9 12 9 18v12H25z','#584a43'),
            front:paths('M22 36c-2-15 10-24 23-24 13 0 24 6 30 17l-2 9-11-3-13-5-24 9z','#678da1')
                +paths('M23 36c15-9 30-12 44-6 6 3 13 2 16 5 3 3-4 6-10 5-10 0-16-4-20-4-12-2-23 4-30 3z','#31566d')
                +line('M32 25q7-9 18-9','#a8bdc9',1.7),
            extra:paths('M31 58l4 8c3 6 9 10 13 11 6 0 11-4 15-10l3-11-7 9-6 5h-7l-6-3z','#765442')
                +line('M43 61q5 1 10 .2','#745444',1.1),
            garment:paths('M31 76l10-5 7 9-8 7zM65 76l-10-5-7 9 8 7z','#91adac')+line('M48 81v15','#b4c9c6',1.5)
        },
        {
            name:'قارئة الخرائط', bg:'#e2ecfb', halo:'#c3d5f0', orbit:'#8b9fce', skin:'#e4ac88', shade:'#be8366', flush:'#df9585',
            top:'#325b7d', hem:'#254767', trim:'#d9e8f5', face:shapes.soft, hairColor:'#5a3d33', eyes:'bold', mouth:'smile', noEars:true,
            motif:badge(line('M6 1l4 5-4 5-4-5zM6 3v6','#629bbd',1),0),
            behind:paths('M19 40c-3-16 8-29 19-30 12-2 22 1 28 8 8 6 13 18 12 26v21l-10 11-35 5-16-14z','#637ba8'),
            front:paths('M23 47c-2-10 1-21 6-28 6-7 15-8 24-7 10 1 19 6 21 15-10-4-19-6-28-4-6 1-12 6-17 10l-3 13-3 15-6 5z','#4d719f')
                +paths('M17 55c3 10 10 17 19 22 8 4 18 2 24-3 6-5 10-12 10-23l-3-19-2-7 6 1 6 12 3 18-3 21-16 13-24-5-20-14z','#4c6999')
                +line('M23 63q8 13 25 16 15-1 23-16','#99b8dd',1.95)
                +line('M31 25q10-10 27-6','#a7bcdf',1.7),
            extra:line('M32 46h2m12 0h5m12 0h4','#5f4e43',1.6)
                +'<rect x="33" y="42" width="13" height="10" rx="4" fill="none" stroke="#5f4e43" stroke-width="1.45"/><rect x="51" y="42" width="13" height="10" rx="4" fill="none" stroke="#5f4e43" stroke-width="1.45"/>',
            garment:dot(59,87,2.4,'#ffcf76')
        },
        {
            name:'الخريج', bg:'#e8e9fb', halo:'#d2d5f5', orbit:'#9a9aca', skin:'#b67652', shade:'#92583e', flush:'#bf7560',
            top:'#344e76', hem:'#293c61', trim:'#bcccee', face:shapes.angular, eyes:'bright', hairColor:'#2a2634', mouth:'grin',
            motif:badge(spark(6,5,'#858ac7')+dot(14,8,1.1,'#858ac7')),
            behind:paths('M25 33c1-11 7-15 12-15h20c10 0 15 8 15 15l-1 11-4-1-3-12H30l-3 12z','#322d3a'),
            front:paths('M25 28l3-10 41 1 3 9-3 9c-14 3-28 2-42-1z','#273e69')
                +paths('M14 21l33-11 36 11-36 12z','#354d7b')
                +paths('M19 20l28-8 31 8-31 8z','#4b669a')
                +line('M50 17l23 9v15','#efc16e',1.8)
                +paths('M73 39l2 4v5h-4v-5z','#f3c369'),
            garment:paths('M30 76l7-2 11 10 11-10 7 2-18 19z','#7f9ccb')
                +line('M37 78l11 10 11-10','#d7e1f5',1.5)
        }
    ];

    const items=collection.map((profile, i) => [
        'av-'+String(i+1).padStart(2,'0'), Object.freeze({name:profile.name, svg:portrait(profile)})
    ]);
    window.AcademyAvatarArt=Object.freeze(Object.fromEntries(items));
}());
