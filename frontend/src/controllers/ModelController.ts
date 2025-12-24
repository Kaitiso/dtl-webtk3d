export const ModelController = {
  rotate(models: any, selectedIndex: any, axis: any, delta: any) {
    if (selectedIndex === null) return models;
    return models.map((item: any, i: any) => {
      if (i !== selectedIndex) return item;
      item.model.rotation[axis] += delta;
      return { ...item };
    });
  },
  setRotation(models: any, selectedIndex: any, axis: any, value: any) {
    if (selectedIndex === null) return models;
    return models.map((item: any, i: any) => {
      if (i !== selectedIndex) return item;
      item.model.rotation[axis] = value;
      return { ...item };
    });
  },
  delete(models: any, selectedIndex: any) {
    if (selectedIndex === null) return models;
    return models.filter((_: any, i: any) => i !== selectedIndex);
  },
};
