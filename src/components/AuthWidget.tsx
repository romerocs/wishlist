import { useState, useEffect, useRef } from 'react';
import supabase from '../utilities/supabase';
import LayoutCluster from './LayoutCluster';
import AppItem from './AppItem';
import SVGChevron from './SVGChevron';

interface Props {
  url?: string;
}

export default function AuthWidget({ url }: Props) {
  const [loggedIn, setLoggedIn] = useState(false);
  const [name, setName] = useState('');
  const [avatarImg, setAvatarImg] = useState('');
  const [panelVisible, setPanelVisible] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getSession();
      const { session } = data;
      const isLoggedIn = Boolean(session);
      setLoggedIn(isLoggedIn);

      if (isLoggedIn && session) {
        const { user } = session;
        setName(user.user_metadata.full_name ?? '');
        setAvatarImg(user.user_metadata.avatar_url ?? '');
      }
    }
    init();
  }, []);

  useEffect(() => {
    function outsideClickHandler(e: MouseEvent) {
      const target = e.target as Element;
      if (!target.closest('.widget') && panelVisible) {
        setPanelVisible(false);
      }
    }
    document.addEventListener('click', outsideClickHandler);
    return () => document.removeEventListener('click', outsideClickHandler);
  }, [panelVisible]);

  async function signInWithGoogle() {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${url}/` },
    });
  }

  async function logOut() {
    await supabase.auth.signOut();
    window.location.href = '/';
  }

  function toggleVisibility() {
    if (panelVisible) {
      if (popoverRef.current) {
        popoverRef.current.animate([{ opacity: 0 }], { duration: 50, easing: 'linear' }).onfinish = () => {
          setPanelVisible(false);
        };
      } else {
        setPanelVisible(false);
      }
    } else {
      setPanelVisible(true);
      requestAnimationFrame(() => {
        if (popoverRef.current) {
          popoverRef.current.animate([{ opacity: 0 }, { opacity: 1 }], {
            duration: 100,
            fill: 'forwards',
            easing: 'linear',
          });
        }
      });
    }
  }

  return (
    <div className="widget">
      {loggedIn ? (
        <div>
          <button className="btn-profile" aria-label="Toggle profile menu" onClick={toggleVisibility}>
            <LayoutCluster gap="var(--s-3)">
              <img className="avatar" src={avatarImg} alt="" referrerPolicy="no-referrer" />
              <span>Hi, {name}</span>
              <SVGChevron width="10px" />
            </LayoutCluster>
          </button>

          {panelVisible && (
            <div className="popover" ref={popoverRef}>
              <AppItem className="popover-pane">
                <LayoutCluster justify="center" style={{ height: '100%' }}>
                  <button className="button" style={{ '--btn-width': '100%' } as React.CSSProperties} onClick={logOut}>
                    Sign Out
                  </button>
                </LayoutCluster>
              </AppItem>
            </div>
          )}
        </div>
      ) : (
        <div>
          <button className="button" onClick={signInWithGoogle}>
            Sign In
          </button>
        </div>
      )}
    </div>
  );
}
