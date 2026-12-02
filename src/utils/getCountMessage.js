function getCountMessage(count, singular, plural, emptyMessage) {
  if (count === 0) {
    return emptyMessage;
  }

  if (count === 1) {
    return `1 ${singular}`;
  }

  return `${count} ${plural}`;
}

export default getCountMessage;