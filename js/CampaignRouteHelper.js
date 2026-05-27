/** Utilidades de ruta compartidas por nivel de campaña. */
const CampaignRouteHelper = {
  isOnSolidGround(scene, x) {
    const route = scene.campaignRoute ?? Level1Route;
    return route.isOnSolidGround?.(scene, x) ?? true;
  },

  groundSurface(scene) {
    return KaelVisuals.getGroundSurfaceY(scene);
  },

  pitCenter(scene, index) {
    const pit = scene.pits?.[index];
    if (!pit) return scene.spawnX ?? 0;
    return (pit.left + pit.right) / 2;
  },

  platSurface(scene, index) {
    return scene.platforms?.[index]?.surfaceY ?? this.groundSurface(scene);
  },
};
