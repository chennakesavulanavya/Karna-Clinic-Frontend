export function generateSlots() {

  const slots = [];

  let startHour = 9;
  let endHour = 17;

  for (let hour = startHour; hour < endHour; hour++) {

    slots.push(formatTime(hour, 0));

    slots.push(formatTime(hour, 30));
  }

  return slots;
}

function formatTime(hour, minute) {

  const period =
    hour >= 12 ? "PM" : "AM";

  const displayHour =
    hour > 12
      ? hour - 12
      : hour;

  const displayMinute =
    minute === 0
      ? "00"
      : minute;

  return `${displayHour}:${displayMinute} ${period}`;
}