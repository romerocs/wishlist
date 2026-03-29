import { useState, useEffect, useRef } from 'react';
import { styled } from 'styled-components';
import supabase from '../utilities/supabase';
import LayoutCluster from './LayoutCluster';
import AppItem from './AppItem';
import SVGChevron from './SVGChevron';
import Button from './Button';

const Widget = styled.div`
  position: relative;
`;

const Popover = styled.div`
  aspect-ratio: 2/1;
  translate: 0 var(--s-1);
  opacity: 0;
  position: absolute;
  width: 100%;
`;

const PopoverPane = styled(AppItem)`
  padding: var(--s3);
  height: 100%;
`;

const BtnProfile = styled.button`
  font-size: var(--s-1);
  font-weight: 700;
  padding: var(--s-1) var(--s1);
`;

const Avatar = styled.img`
  background-color: gray;
  width: 35px;
  height: 35px;
  border-radius: 100%;
  overflow: hidden;
`;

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
    <Widget>
      {loggedIn ? (
        <div>
          <BtnProfile aria-label="Toggle profile menu" onClick={toggleVisibility}>
            <LayoutCluster gap="var(--s-3)">
              <Avatar src={avatarImg} alt="" referrerPolicy="no-referrer" />
              <span>Hi, {name}</span>
              <SVGChevron width="10px" />
            </LayoutCluster>
          </BtnProfile>

          {panelVisible && (
            <Popover ref={popoverRef}>
              <PopoverPane>
                <LayoutCluster justify="center" style={{ height: '100%' }}>
                  <button className="button" style={{ '--btn-width': '100%' } as React.CSSProperties} onClick={logOut}>
                    Sign Out
                  </button>
                </LayoutCluster>
              </PopoverPane>
            </Popover>
          )}
        </div>
      ) : (
        <div>
          <Button onClick={signInWithGoogle}>
            Sign In
          </Button>
        </div>
      )}
    </Widget>
  );
}
