// Every photo in the gallery, with its label. The clinic still has to approve the labels.
// n: photos in a row on a wide screen, m: on a tablet. at: which side of a photo to keep when it is cropped. r: shape of the small picture.
export default [
{ id: 'clinic', name: 'Our clinic', text: 'The entrance, the reception and the treatment rooms.', n: 3, m: 3, r: '1', photos: [
  { img: 'clinic-reception', w: 1000, h: 614, at: '82% 50%', t: 'Reception', d: 'Where you check in and wait.', alt: 'Reception with a pink desk, a blue sofa and a wooden ceiling' },
  { img: 'clinic-signboard', w: 604, h: 579, at: '50% 8%', t: 'The entrance', d: 'Look for this board on Aarthi Theatre Road.', alt: 'Black Karthik Dental Clinic signboard with a white tooth, above the entrance' },
  { img: 'clinic-room', w: 889, h: 875, t: 'Treatment room', d: 'Dental chair with its light and X-ray arm.', alt: 'White dental chair beside a window with blinds and a wooden cupboard' },
  { img: 'clinic-room-two', w: 860, h: 1000, t: 'Second treatment room', d: 'Seen from the door.', alt: 'Bright treatment room with a dental chair and tall wooden cupboards' },
  { img: 'clinic-chair', w: 696, h: 1200, t: 'Dental chair', d: 'With a screen beside it to show you your X-rays.', alt: 'White dental chair with a light overhead and a monitor beside it' } ] },
{ id: 'implant', name: 'Guided implant and crown', text: 'One broken front tooth, replaced with an implant and a ready-made crown in a single visit.', n: 4, m: 2, r: '4/3', more: ['dental-implants', 'About dental implants'], photos: [
  { img: 'implant-broken-tooth', w: 509, h: 270, t: 'Before', d: 'The front tooth is broken near the gum.', alt: 'Upper front tooth broken off near the gum' },
  { img: 'implant-crown-model', w: 1000, h: 671, t: 'Crown on a model', d: 'Made before the visit, on a copy of the teeth.', alt: 'White crown with a pink gum part on a black model of the teeth' },
  { img: 'implant-guide', w: 538, h: 365, t: 'Surgical guide', d: 'The hole shows where the implant goes.', alt: 'Clear guide with a round hole, fitted over the upper teeth' },
  { img: 'implant-after', w: 460, h: 380, t: 'After', d: 'The new crown in place.', alt: 'Open mouth showing the replaced upper front tooth' } ] },
{ id: 'smile', name: 'Smile design', text: 'One patient, before and after their front teeth were redone.', n: 3, r: '3/2', more: ['smile-makeover', 'About smile makeovers'], photos: [
  { img: 'smile-before', w: 893, h: 643, t: 'Before', d: 'Stained front teeth with gaps.', alt: 'Yellowed upper front teeth with gaps between them' },
  { img: 'smile-close', w: 1000, h: 481, t: 'After, close up', d: 'Gaps closed and colour evened out.', alt: 'Even, light upper front teeth with the lip lifted' },
  { img: 'smile-after', w: 342, h: 196, t: 'After, smiling', d: 'How it looks day to day.', alt: 'Smile showing even upper front teeth' } ] },
{ id: 'braces', name: 'Braces, stage by stage', text: 'Crowded teeth before braces, with braces on, and after they came off.', n: 5, m: 2, r: '4/3', more: ['dental-braces', 'About dental braces'], photos: [
  { img: 'braces-smile-before', w: 900, h: 720, t: 'Smile, before', d: 'One front tooth sits out of line.', alt: 'Smile with a front tooth out of line, before braces' },
  { img: 'braces-upper-before', w: 900, h: 720, t: 'Upper teeth, before', d: 'Two teeth are pushed towards the palate.', alt: 'Crowded upper teeth seen from below, before braces' },
  { img: 'braces-lower', w: 1000, h: 666, t: 'Lower teeth, before', d: 'One tooth has no room in the row.', alt: 'Crowded lower teeth with one tooth pushed towards the tongue' },
  { img: 'braces-on-close', w: 798, h: 450, t: 'Braces on', d: 'The wire starts to pull each tooth.', alt: 'Upper teeth with brackets and a thin wire at the start of treatment' },
  { img: 'braces-wire', w: 816, h: 577, t: 'Row taking shape', d: 'The upper teeth form a curve.', alt: 'Upper teeth with braces, now close to an even curve' },
  { img: 'braces-front-before', w: 900, h: 720, t: 'Near the end', d: 'Straight teeth, with the wire still on.', alt: 'Upper front teeth with metal braces' },
  { img: 'braces-front-after', w: 900, h: 720, t: 'Front, after', d: 'The braces are off.', alt: 'Straight front teeth after the braces came off' },
  { img: 'braces-upper-after', w: 900, h: 720, t: 'Upper teeth, after', d: 'An even curve, seen from below.', alt: 'Upper teeth in an even curve, after braces' },
  { img: 'braces-side-view', w: 1000, h: 683, t: 'Side, after', d: 'Upper and lower teeth meet.', alt: 'Side view of upper and lower teeth meeting, after braces' },
  { img: 'braces-smile-after', w: 900, h: 720, t: 'Smile, after', d: 'The front teeth line up.', alt: 'Smile with even upper front teeth, after braces' } ] },
{ id: 'root-canal', name: 'Root canal X-rays', text: 'Roots that bend, split or join need more care. These are X-rays of our own patients.', n: 6, r: '4/5', more: ['root-canal', 'About root canal treatment'], photos: [
  { img: 'xray-split-canals', w: 721, h: 1000, t: 'Canals that split', d: 'One tooth whose canal divides on the way down.', alt: 'X-ray of a filled root canal that divides inside the root' },
  { img: 'xray-sharp-curve', w: 900, h: 642, at: '100% 50%', t: 'A sharp curve', d: 'One root bends back like a hook.', alt: 'X-ray of an upper back tooth with a sharply curved root canal' },
  { img: 'xray-curved-canals', w: 1000, h: 955, t: 'Curved canals', d: 'The canals bend near the root tips.', alt: 'X-ray of a lower back tooth with root canals curving at the tips' },
  { img: 'xray-in-treatment', w: 762, h: 1000, t: 'During treatment', d: 'An X-ray taken partway through.', alt: 'X-ray of a back tooth during root canal treatment' },
  { img: 'xray-canals-meet', w: 804, h: 1000, t: 'Canals that meet', d: 'Two canals join at the root tip.', alt: 'X-ray of two root canals that join at the tip of the root' },
  { img: 'xray-long-root', w: 777, h: 1000, t: 'Two canals, one root', d: 'Checked with an X-ray during treatment.', alt: 'X-ray of a narrow root with two canals during treatment' } ] },
];
