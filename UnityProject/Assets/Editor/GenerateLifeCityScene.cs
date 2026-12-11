#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using System.IO;

public static class GenerateLifeCityScene
{
    [MenuItem("LIFE CITY/Generate playable scene")]
    public static void Generate()
    {
        var scene=EditorSceneManager.NewScene(NewSceneSetup.DefaultGameObjects,NewSceneMode.Single);
        var root=new GameObject("LIFE CITY Bootstrap");
        root.AddComponent<LifeCityBootstrap>();
        Directory.CreateDirectory("Assets/Scenes");
        EditorSceneManager.SaveScene(scene,"Assets/Scenes/LifeCity.unity");
        AssetDatabase.SaveAssets();
        Debug.Log("LIFE CITY scene created. Press Play to generate the city.");
    }
}
#endif
