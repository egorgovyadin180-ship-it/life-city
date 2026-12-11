using UnityEngine;

public sealed class LifeCityBootstrap : MonoBehaviour
{
    static readonly Color[] Facades = { new Color(.48f,.49f,.47f), new Color(.34f,.40f,.43f), new Color(.61f,.55f,.46f), new Color(.30f,.38f,.42f), new Color(.55f,.55f,.51f) };
    Material MakeMat(Color color, float metallic = 0f, float smooth = .25f)
    {
        var m = new Material(Shader.Find("Standard"));
        m.color = color; m.SetFloat("_Metallic", metallic); m.SetFloat("_Glossiness", smooth); return m;
    }
    GameObject Cube(string name, Vector3 pos, Vector3 scale, Material mat, Transform parent = null)
    {
        var g = GameObject.CreatePrimitive(PrimitiveType.Cube);
        g.name = name; g.transform.position = pos; g.transform.localScale = scale;
        if (parent) g.transform.SetParent(parent, true);
        g.GetComponent<Renderer>().sharedMaterial = mat; return g;
    }
    void Start()
    {
        if (GameObject.Find("LIFE CITY WORLD")) return;
        var root = new GameObject("LIFE CITY WORLD");
        var grass = MakeMat(new Color(.25f,.34f,.25f));
        var asphalt = MakeMat(new Color(.13f,.16f,.18f));
        var concrete = MakeMat(new Color(.52f,.53f,.51f));
        var marking = MakeMat(new Color(.88f,.83f,.68f));
        var glass = MakeMat(new Color(.12f,.23f,.29f), .45f, .7f);
        Cube("Ground", Vector3.down * .2f, new Vector3(600,.3f,600), grass, root.transform);
        // Main avenues and a 9 x 9 street grid. Building footprints stay inside blocks.
        Cube("North South Avenue", Vector3.zero, new Vector3(14,.12f,600), asphalt, root.transform);
        Cube("East West Avenue", Vector3.zero, new Vector3(600,.12f,14), asphalt, root.transform);
        for (int i=-4; i<=4; i++)
        {
            if (i == 0) continue;
            Cube("Vertical Road", new Vector3(i*62,.01f,0), new Vector3(9,.12f,600), asphalt, root.transform);
            Cube("Horizontal Road", new Vector3(0,.01f,i*62), new Vector3(600,.12f,9), asphalt, root.transform);
        }
        for (int x=-4; x<=4; x++) for (int z=-4; z<=4; z++)
        {
            if (Mathf.Abs(x)<1 && Mathf.Abs(z)<1) continue;
            float px=x*62+29, pz=z*62+29;
            float w=24+Mathf.Abs(x*13+z*7)%13, d=23+Mathf.Abs(z*11+x*5)%14;
            float h=15+(Mathf.Abs(x*19+z*23)%5)*5;
            var facade=MakeMat(Facades[Mathf.Abs(x*3+z*5)%Facades.Length]);
            Cube("Building",new Vector3(px,h/2,pz),new Vector3(w,h,d),facade,root.transform);
            Cube("Roof rim",new Vector3(px,h+.2f,pz),new Vector3(w+1,.4f,d+1),concrete,root.transform);
            // Repeated dark window bands on all four faces.
            for(int floor=1; floor<h/4; floor++)
            {
                Cube("Front window band",new Vector3(px,floor*4,pz-d/2-.015f),new Vector3(w*.72f,1.35f,.04f),glass,root.transform);
                Cube("Side window band",new Vector3(px+w/2+.015f,floor*4,pz),new Vector3(.04f,1.35f,d*.72f),glass,root.transform);
            }
        }
        // Sidewalk strips and lane markings on the central crossing.
        for(int s=-1;s<=1;s+=2)
        {
            Cube("Sidewalk",new Vector3(s*9,.02f,0),new Vector3(2,.18f,600),concrete,root.transform);
            Cube("Sidewalk",new Vector3(0,.02f,s*9),new Vector3(600,.18f,2),concrete,root.transform);
        }
        for(int i=0;i<8;i++)
        {
            Cube("Crosswalk",new Vector3(-13+i*3.5f,.09f,0),new Vector3(1.2f,.025f,5.2f),marking,root.transform);
            Cube("Crosswalk",new Vector3(0,.09f,-13+i*3.5f),new Vector3(5.2f,.025f,1.2f),marking,root.transform);
        }
        // Sun, sky, fog and day/night controller.
        var sunObject=new GameObject("Sun"); var sun=sunObject.AddComponent<Light>();
        sun.type=LightType.Directional; sun.intensity=1.2f; sun.shadows=LightShadows.Soft;
        sunObject.transform.rotation=Quaternion.Euler(48,-35,0);
        RenderSettings.ambientMode=UnityEngine.Rendering.AmbientMode.Flat;
        RenderSettings.fog=true; RenderSettings.fogMode=FogMode.Exponential; RenderSettings.fogDensity=.0018f;
        gameObject.AddComponent<DayNightCycle>().sun=sun;
        // Player car: separate chassis and wheel visuals, with real rigidbody collision.
        var car=new GameObject("Player Car"); car.transform.position=new Vector3(0,.9f,22);
        var body=car.AddComponent<Rigidbody>(); body.mass=1250; body.drag=.12f;
        var chassis=Cube("Car body",new Vector3(0,.75f,0),new Vector3(2.05f,.55f,4.35f),MakeMat(new Color(.61f,.12f,.16f),.65f,.7f),car.transform);
        chassis.transform.localPosition=new Vector3(0,.75f,0);
        var cabin=Cube("Cabin",new Vector3(0,1.35f,.05f),new Vector3(1.7f,.72f,1.9f),glass,car.transform);
        cabin.transform.localPosition=new Vector3(0,1.35f,.05f);
        var collider=car.AddComponent<BoxCollider>(); collider.center=new Vector3(0,.85f,0); collider.size=new Vector3(2.1f,1.6f,4.4f);
        var controller=car.AddComponent<CarController>();
        // Driver avatar, parked until the player presses E.
        var avatar=GameObject.CreatePrimitive(PrimitiveType.Capsule);
        avatar.name="Player"; avatar.transform.position=new Vector3(3,1,22);
        avatar.GetComponent<Renderer>().sharedMaterial=MakeMat(new Color(.15f,.25f,.34f));
        Object.Destroy(avatar.GetComponent<CapsuleCollider>());
        var walker=avatar.AddComponent<WalkerController>(); avatar.SetActive(false);
        var cameraObject=Camera.main ? Camera.main.gameObject : new GameObject("Main Camera");
        cameraObject.tag="MainCamera";
        if (!cameraObject.GetComponent<Camera>()) cameraObject.AddComponent<Camera>();
        var follow=cameraObject.GetComponent<ThirdPersonCamera>() ?? cameraObject.AddComponent<ThirdPersonCamera>();
        follow.target=car.transform; cameraObject.transform.position=new Vector3(0,6,12);
        // Simple collectible route with persistent cash reward.
        for(int i=0;i<8;i++)
        {
            float a=i*Mathf.PI/4f;
            var pickup=GameObject.CreatePrimitive(PrimitiveType.Sphere);
            pickup.name="Gold marker"; pickup.transform.position=new Vector3(Mathf.Cos(a)*105,.9f,Mathf.Sin(a)*105);
            pickup.transform.localScale=Vector3.one*.9f; pickup.GetComponent<Renderer>().sharedMaterial=MakeMat(new Color(1f,.68f,.08f),.7f,.8f);
            var trigger=pickup.AddComponent<SphereCollider>(); trigger.isTrigger=true;
            pickup.AddComponent<GoldPickup>();
        }
        var ui=new GameObject("LIFE CITY UI"); ui.AddComponent<LifeCityGameManager>().Configure(car,controller,avatar,walker,follow);
    }
}

public sealed class GoldPickup : MonoBehaviour
{
    void Update(){ transform.Rotate(0,75f*Time.deltaTime,0); }
    void OnTriggerEnter(Collider other)
    {
        if(!other.GetComponentInParent<CarController>()) return;
        LifeCityGameManager.AddMoney(250);
        Destroy(gameObject);
    }
}

public sealed class LifeCityGameManager : MonoBehaviour
{
    static int money;
    GameObject car, avatar;
    CarController carController;
    WalkerController walker;
    ThirdPersonCamera cameraFollow;
    public static void AddMoney(int amount){ money+=amount; PlayerPrefs.SetInt("lifecity-money",money); }
    public void Configure(GameObject c,CarController cc,GameObject a,WalkerController w,ThirdPersonCamera cam)
    { car=c; carController=cc; avatar=a; walker=w; cameraFollow=cam; money=PlayerPrefs.GetInt("lifecity-money",0); }
    void Update()
    {
        if(Input.GetKeyDown(KeyCode.E))
        {
            bool driving=car.activeSelf;
            car.SetActive(!driving); avatar.SetActive(driving);
            carController.enabled=!driving; walker.enabled=driving;
            cameraFollow.target=driving?avatar.transform:car.transform;
        }
    }
    void OnGUI()
    {
        GUI.color=Color.white;
        GUI.Box(new Rect(18,18,270,100),"LIFE CITY  |  НЕЗАВИСИМОСТЬ");
        GUI.Label(new Rect(32,48,240,24),car.activeSelf ? "СКОРОСТЬ: "+Mathf.RoundToInt(carController.SpeedKmh)+" КМ/Ч" : "РЕЖИМ ПРОГУЛКИ");
        GUI.Label(new Rect(32,72,240,24),"ДЕНЬГИ: "+money+" ₽");
        GUI.Label(new Rect(18,122,560,24),"WASD — движение  |  SPACE — ручник  |  SHIFT — нитро  |  E — выйти/сесть  |  N — день/ночь");
    }
}
